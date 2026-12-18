import 'package:flutter/material.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/theme.dart';
import '../../core/widgets/bharat_connect_marks.dart';

const List<String> _kOfficialTransactionDispositions = [
  'Transaction Successful, Amount Debited but services not received',
  'Transaction Successful, Amount Debited but Service Disconnected or Service Stopped',
  'Transaction Successful, Amount Debited but Late Payment Surcharge Charges add in next bill',
  'Erroneously paid in wrong account',
  'Duplicate Payment',
  'Erroneously paid the wrong amount',
  'Payment information not received from Biller or Delay in receiving payment information from the Biller.',
  'Bill Paid but Amount not adjusted or still showing due amount.',
];

/// NPCI Bharat Connect Complaint Registration (h, k) & Complaint Tracking (i)
/// with single Bharat Connect logo placed at top-right of the screen.
class SupportScreen extends StatefulWidget {
  const SupportScreen({
    super.key,
    required this.store,
    this.initialTxnRefId,
  });

  final RechargStore store;
  final String? initialTxnRefId;

  @override
  State<SupportScreen> createState() => _SupportScreenState();
}

class _SupportScreenState extends State<SupportScreen> {
  late final TextEditingController _txnCtrl;
  final _mobileCtrl = TextEditingController();
  late final TextEditingController _fromDateCtrl;
  late final TextEditingController _toDateCtrl;
  final _descCtrl = TextEditingController();
  final _trackCtrl = TextEditingController();

  // Transaction complaint reference option:
  // 'TXN_ID' (B-Connect Transaction Id) OR 'MOBILE_DATE' (Mobile No + Date Range)
  String _refMode = 'TXN_ID';
  late String _disposition;
  bool _dispDropdownOpen = false;

  bool _submitting = false;
  bool _tracking = false;
  int _activeTab = 0; // 0 = Complaint Registration, 1 = Complaint Tracking

  Map<String, String>? _registerResponse;
  String? _bannerMsg;
  bool _bannerIsError = false;
  Map<String, dynamic>? _tracked;

  List<String> get _dispositions {
    final fromMeta = widget.store.meta?.dispositions ?? const <String>[];
    final seen = <String>{};
    final out = <String>[];
    for (final raw in [..._kOfficialTransactionDispositions, ...fromMeta]) {
      final norm = raw.trim().replaceAll(RegExp(r'\.+$'), '').toLowerCase();
      if (seen.add(norm)) {
        out.add(raw);
      }
    }
    return out;
  }

  static String _isoDate(DateTime dt) {
    final y = dt.year.toString().padLeft(4, '0');
    final m = dt.month.toString().padLeft(2, '0');
    final d = dt.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }

  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    final weekAgo = now.subtract(const Duration(days: 7));
    _txnCtrl = TextEditingController(text: widget.initialTxnRefId ?? '');
    _fromDateCtrl = TextEditingController(text: _isoDate(weekAgo));
    _toDateCtrl = TextEditingController(text: _isoDate(now));
    _disposition = _dispositions.first;
  }

  @override
  void dispose() {
    _txnCtrl.dispose();
    _mobileCtrl.dispose();
    _fromDateCtrl.dispose();
    _toDateCtrl.dispose();
    _descCtrl.dispose();
    _trackCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickDate(TextEditingController ctrl) async {
    final initial = DateTime.tryParse(ctrl.text.trim()) ?? DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: initial,
      firstDate: DateTime(2020),
      lastDate: DateTime.now().add(const Duration(days: 1)),
    );
    if (picked != null) {
      setState(() => ctrl.text = _isoDate(picked));
    }
  }

  Future<void> _submitComplaint() async {
    var effectiveTxnId = _txnCtrl.text.trim();
    final cleanMob = _mobileCtrl.text.replaceAll(RegExp(r'\D'), '');
    final fromDate = _fromDateCtrl.text.trim();
    final toDate = _toDateCtrl.text.trim();
    final desc = _descCtrl.text.trim();

    if (_refMode == 'TXN_ID') {
      if (effectiveTxnId.isEmpty) {
        setState(() {
          _bannerIsError = true;
          _bannerMsg = 'Please enter a B-Connect Transaction Id.';
        });
        return;
      }
    } else {
      if (!RegExp(r'^[6-9]\d{9}$').hasMatch(cleanMob) ||
          fromDate.isEmpty ||
          toDate.isEmpty) {
        setState(() {
          _bannerIsError = true;
          _bannerMsg =
              'Please enter a valid 10-digit Mobile Number and From/To Date range.';
        });
        return;
      }
    }

    if (desc.isEmpty) {
      setState(() {
        _bannerIsError = true;
        _bannerMsg = 'Please enter a Complaint Description.';
      });
      return;
    }

    setState(() {
      _submitting = true;
      _bannerMsg = null;
      _registerResponse = null;
    });

    // If registering with Mobile + Date Range, resolve matching B-Connect Txn ID first if available
    if (_refMode == 'MOBILE_DATE') {
      final lookup = await widget.store.api.trackTransaction(
        trackingType: 'MOBILE_NO',
        trackingValue: cleanMob,
        fromDate: fromDate,
        toDate: toDate,
      );
      if (lookup.ok && lookup.data?['txnList'] is List) {
        final list = (lookup.data!['txnList'] as List)
            .whereType<Map>()
            .toList();
        if (list.isNotEmpty && list.first['txnReferenceId'] != null) {
          effectiveTxnId = list.first['txnReferenceId'].toString();
        }
      }
    }

    final res = await widget.store.api.registerComplaint(
      complaintType: 'Transaction',
      txnRefId: effectiveTxnId.isNotEmpty ? effectiveTxnId : null,
      mobileNo: _refMode == 'MOBILE_DATE' ? cleanMob : null,
      fromDate: _refMode == 'MOBILE_DATE' ? fromDate : null,
      toDate: _refMode == 'MOBILE_DATE' ? toDate : null,
      complaintDisposition: _disposition,
      complaintDesc: desc,
    );

    if (!mounted) return;
    setState(() => _submitting = false);

    if (!res.ok || res.data?['responseCode'] != '000') {
      setState(() {
        _bannerIsError = true;
        _bannerMsg = res.error ?? 'Could not register complaint.';
      });
      return;
    }

    final cid = (res.data?['complaintId'] ?? '').toString();
    final assigned = (res.data?['complaintAssigned'] ?? 'OU12').toString();
    setState(() {
      _bannerIsError = false;
      _bannerMsg = 'Complaint registered successfully! Complaint ID: $cid';
      _registerResponse = {
        'complaintAssigned': assigned,
        'complaintId': cid,
        'reference': (res.data?['txnRefId'] ?? effectiveTxnId).toString().isNotEmpty
            ? (res.data?['txnRefId'] ?? effectiveTxnId).toString()
            : cleanMob,
      };
      _trackCtrl.text = cid;
      _descCtrl.clear();
    });
    await widget.store.refreshComplaints();
  }

  Future<void> _trackComplaint([String? overrideId]) async {
    final id = (overrideId ?? _trackCtrl.text).trim();
    if (id.isEmpty) return;

    setState(() {
      _tracking = true;
      _bannerMsg = null;
    });

    final res = await widget.store.api.trackComplaint(
      id,
      complaintType: 'Transaction',
    );
    if (!mounted) return;
    setState(() => _tracking = false);

    final okCode = res.data?['complaintResponseCode'] == '000' ||
        res.data?['responseCode'] == '000';

    if (!res.ok || !okCode) {
      setState(() {
        _tracked = null;
        _bannerIsError = true;
        _bannerMsg = res.error ?? 'Complaint ID not found.';
      });
      return;
    }

    setState(() => _tracked = res.data);
  }

  void _showComplaintSmsDialog() {
    final resp = _registerResponse;
    if (resp == null) return;
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.sms_rounded, color: RechargColors.crimson, size: 20),
            SizedBox(width: 8),
            Expanded(
              child: Text(
                'Complaint Registration SMS',
                style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w800),
              ),
            ),
          ],
        ),
        content: Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: RechargColors.bg,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: RechargColors.line),
          ),
          child: Text(
            'From: BH-BCONCT\n\n'
            'Dear Customer, your Bharat Connect complaint has been registered successfully.\n\n'
            'complaintId: ${resp['complaintId']}\n'
            'complaintAssigned: ${resp['complaintAssigned']}\n'
            'Reference: ${resp['reference']}\n\n'
            'Track your complaint status anytime using your Complaint ID. Thank you.',
            style: const TextStyle(fontSize: 12.5, height: 1.45),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.store,
      builder: (context, _) {
        final complaints = widget.store.complaints;
        return Scaffold(
          backgroundColor: RechargColors.bg,
          appBar: AppBar(
            backgroundColor: RechargColors.surface,
            title: Text(
              _activeTab == 0
                  ? 'Complaint Registration'
                  : 'Complaint Tracking',
              style: const TextStyle(fontSize: 16.5, fontWeight: FontWeight.w800),
            ),
            actions: const [
              Padding(
                padding: EdgeInsets.only(right: 14),
                child: Center(child: BharatConnectLogoMark(height: 28)),
              ),
            ],
          ),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 32),
            children: [
              // Segmented Tabs: Complaint Registration vs Complaint Tracking
              Container(
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: RechargColors.line),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: GestureDetector(
                        onTap: () => setState(() => _activeTab = 0),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: _activeTab == 0
                                ? RechargColors.ink
                                : Colors.transparent,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            'Complaint Registration',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                              color: _activeTab == 0
                                  ? Colors.white
                                  : RechargColors.textDim,
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => setState(() => _activeTab = 1),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: _activeTab == 1
                                ? RechargColors.ink
                                : Colors.transparent,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            'Complaint Tracking',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                              color: _activeTab == 1
                                  ? Colors.white
                                  : RechargColors.textDim,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),

              if (_bannerMsg != null) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: _bannerIsError
                        ? RechargColors.dangerBg
                        : RechargColors.successBg,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: _bannerIsError
                          ? RechargColors.crimsonBorder
                          : RechargColors.success.withValues(alpha: 0.35),
                    ),
                  ),
                  child: Text(
                    _bannerMsg!,
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w700,
                      color: _bannerIsError
                          ? RechargColors.crimsonDark
                          : RechargColors.success,
                    ),
                  ),
                ),
              ],

              if (_activeTab == 0) ...[
                // Complaint Registration — ONLY 4 input fields for Transaction type
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: RechargColors.surface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: RechargColors.line),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Transaction Complaint Registration',
                        style: TextStyle(
                          fontSize: 15.5,
                          fontWeight: FontWeight.w800,
                          color: RechargColors.text,
                        ),
                      ),
                      const SizedBox(height: 12),

                      // Field 1: Type of Complaint (already selected as Transaction radio)
                      const Text(
                        '1. Type of Complaint',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: RechargColors.textDim,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 8,
                        ),
                        decoration: BoxDecoration(
                          color: RechargColors.crimsonTint,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: RechargColors.crimson),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.radio_button_checked_rounded,
                              size: 16,
                              color: RechargColors.crimson,
                            ),
                            SizedBox(width: 8),
                            Text(
                              'Transaction',
                              style: TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w800,
                                color: RechargColors.text,
                              ),
                            ),
                          ],
                        ),
                      ),

                      const SizedBox(height: 14),

                      // Field 2: B-Connect Transaction ID OR Mobile No & Date Range combination
                      const Text(
                        '2. Transaction Reference *',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: RechargColors.textDim,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Row(
                        children: [
                          Expanded(
                            child: _RadioChoiceTile(
                              label: 'B-Connect Txn ID',
                              selected: _refMode == 'TXN_ID',
                              onTap: () => setState(() => _refMode = 'TXN_ID'),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: _RadioChoiceTile(
                              label: 'Mobile + Date Range',
                              selected: _refMode == 'MOBILE_DATE',
                              onTap: () =>
                                  setState(() => _refMode = 'MOBILE_DATE'),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      if (_refMode == 'TXN_ID')
                        TextField(
                          controller: _txnCtrl,
                          decoration: const InputDecoration(
                            labelText: 'B-Connect Transaction Id *',
                            hintText: 'Received in Pay Response (e.g. CC01...)',
                          ),
                        )
                      else ...[
                        TextField(
                          controller: _mobileCtrl,
                          keyboardType: TextInputType.phone,
                          maxLength: 10,
                          decoration: const InputDecoration(
                            counterText: '',
                            labelText: 'Mobile Number *',
                            hintText: '10-digit mobile number',
                          ),
                        ),
                        const SizedBox(height: 10),
                        Row(
                          children: [
                            Expanded(
                              child: TextField(
                                controller: _fromDateCtrl,
                                readOnly: true,
                                onTap: () => _pickDate(_fromDateCtrl),
                                decoration: const InputDecoration(
                                  labelText: 'From Date *',
                                  suffixIcon: Icon(
                                    Icons.calendar_today_rounded,
                                    size: 16,
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: TextField(
                                controller: _toDateCtrl,
                                readOnly: true,
                                onTap: () => _pickDate(_toDateCtrl),
                                decoration: const InputDecoration(
                                  labelText: 'To Date *',
                                  suffixIcon: Icon(
                                    Icons.calendar_today_rounded,
                                    size: 16,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],

                      const SizedBox(height: 14),

                      // Field 3: Complaint Disposition Dropdown (inline expandable below heading so header/field stays visible)
                      const Text(
                        '3. Complaint Disposition *',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: RechargColors.textDim,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Builder(
                        builder: (context) {
                          final currentVal = _dispositions.contains(_disposition)
                              ? _disposition
                              : _dispositions.first;
                          return Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              InkWell(
                                borderRadius: BorderRadius.circular(12),
                                onTap: () => setState(
                                  () => _dispDropdownOpen = !_dispDropdownOpen,
                                ),
                                child: Container(
                                  width: double.infinity,
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 12,
                                    vertical: 12,
                                  ),
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: _dispDropdownOpen
                                          ? RechargColors.crimson
                                          : RechargColors.line,
                                      width: _dispDropdownOpen ? 1.4 : 1,
                                    ),
                                  ),
                                  child: Row(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.center,
                                    children: [
                                      Expanded(
                                        child: Text(
                                          currentVal,
                                          softWrap: true,
                                          style: const TextStyle(
                                            fontSize: 13,
                                            height: 1.4,
                                            fontWeight: FontWeight.w600,
                                            color: RechargColors.text,
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 8),
                                      Icon(
                                        _dispDropdownOpen
                                            ? Icons.keyboard_arrow_up_rounded
                                            : Icons.keyboard_arrow_down_rounded,
                                        size: 22,
                                        color: RechargColors.crimson,
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                              if (_dispDropdownOpen) ...[
                                const SizedBox(height: 6),
                                Container(
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(14),
                                    border: Border.all(
                                      color: RechargColors.line,
                                    ),
                                    boxShadow: [
                                      BoxShadow(
                                        color: RechargColors.ink.withValues(
                                          alpha: 0.08,
                                        ),
                                        blurRadius: 14,
                                        offset: const Offset(0, 6),
                                      ),
                                    ],
                                  ),
                                  clipBehavior: Clip.antiAlias,
                                  child: Column(
                                    children: [
                                      for (
                                        var i = 0;
                                        i < _dispositions.length;
                                        i++
                                      ) ...[
                                        if (i > 0)
                                          const Divider(
                                            height: 1,
                                            color: RechargColors.line,
                                          ),
                                        InkWell(
                                          onTap: () {
                                            setState(() {
                                              _disposition = _dispositions[i];
                                              _dispDropdownOpen = false;
                                            });
                                          },
                                          child: Container(
                                            width: double.infinity,
                                            color:
                                                _dispositions[i] == currentVal
                                                ? RechargColors.crimsonTint
                                                : Colors.white,
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 14,
                                              vertical: 11,
                                            ),
                                            child: Row(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Expanded(
                                                  child: Text(
                                                    _dispositions[i],
                                                    softWrap: true,
                                                    style: TextStyle(
                                                      fontSize: 13,
                                                      height: 1.4,
                                                      fontWeight:
                                                          _dispositions[i] ==
                                                              currentVal
                                                          ? FontWeight.w800
                                                          : FontWeight.w600,
                                                      color:
                                                          _dispositions[i] ==
                                                              currentVal
                                                          ? RechargColors
                                                                .crimson
                                                          : RechargColors.text,
                                                    ),
                                                  ),
                                                ),
                                                if (_dispositions[i] ==
                                                    currentVal) ...[
                                                  const SizedBox(width: 8),
                                                  const Icon(
                                                    Icons.check_rounded,
                                                    size: 18,
                                                    color:
                                                        RechargColors.crimson,
                                                  ),
                                                ],
                                              ],
                                            ),
                                          ),
                                        ),
                                      ],
                                    ],
                                  ),
                                ),
                              ],
                            ],
                          );
                        },
                      ),

                      const SizedBox(height: 12),

                      // Field 4: Complaint Description
                      TextField(
                        controller: _descCtrl,
                        maxLines: 3,
                        maxLength: 255,
                        decoration: const InputDecoration(
                          labelText: '4. Complaint Description *',
                          hintText: 'Describe your transaction issue...',
                        ),
                      ),

                      const SizedBox(height: 8),
                      SizedBox(
                        width: double.infinity,
                        height: 46,
                        child: FilledButton(
                          style: FilledButton.styleFrom(
                            backgroundColor: RechargColors.ink,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                          ),
                          onPressed: _submitting ? null : _submitComplaint,
                          child: Text(
                            _submitting
                                ? 'REGISTERING...'
                                : 'REGISTER COMPLAINT',
                            style: const TextStyle(fontWeight: FontWeight.w800),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                // Complaint Registration Response Card (complaintAssigned, complaintId)
                if (_registerResponse != null) ...[
                  const SizedBox(height: 14),
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: RechargColors.success.withValues(alpha: 0.45),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Complaint Registration Response',
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w800,
                            color: RechargColors.text,
                          ),
                        ),
                        const SizedBox(height: 10),
                        _KeyValRow(
                          'complaintAssigned',
                          _registerResponse!['complaintAssigned'] ?? '—',
                        ),
                        _KeyValRow(
                          'complaintId',
                          _registerResponse!['complaintId'] ?? '—',
                          highlightCrimson: true,
                        ),
                        const SizedBox(height: 12),
                        Row(
                          children: [
                            Expanded(
                              child: OutlinedButton.icon(
                                onPressed: _showComplaintSmsDialog,
                                icon: const Icon(Icons.sms_rounded, size: 15),
                                label: const Text('Registration SMS'),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: FilledButton.icon(
                                style: FilledButton.styleFrom(
                                  backgroundColor: RechargColors.crimson,
                                ),
                                onPressed: () {
                                  final cid =
                                      _registerResponse!['complaintId'] ?? '';
                                  setState(() => _activeTab = 1);
                                  _trackComplaint(cid);
                                },
                                icon: const Icon(Icons.search_rounded, size: 15),
                                label: const Text('Track Complaint'),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ] else ...[
                // Complaint Tracking — Track ONLY by Type (Transaction radio) + Complaint ID
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: RechargColors.surface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: RechargColors.line),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Track Transaction Complaint',
                        style: TextStyle(
                          fontSize: 15.5,
                          fontWeight: FontWeight.w800,
                          color: RechargColors.text,
                        ),
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        'Track complaint status using Complaint ID only.',
                        style: TextStyle(
                          fontSize: 11.5,
                          color: RechargColors.textMute,
                        ),
                      ),
                      const SizedBox(height: 12),
                      const Text(
                        'Type of Complaint',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: RechargColors.textDim,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 8,
                        ),
                        decoration: BoxDecoration(
                          color: RechargColors.crimsonTint,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: RechargColors.crimson),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.radio_button_checked_rounded,
                              size: 16,
                              color: RechargColors.crimson,
                            ),
                            SizedBox(width: 8),
                            Text(
                              'Transaction',
                              style: TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w800,
                                color: RechargColors.text,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _trackCtrl,
                              decoration: const InputDecoration(
                                labelText: 'Complaint ID *',
                                hintText: 'e.g. KK1483101989391',
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          FilledButton(
                            style: FilledButton.styleFrom(
                              backgroundColor: RechargColors.crimson,
                              padding: const EdgeInsets.symmetric(
                                horizontal: 16,
                                vertical: 15,
                              ),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                            ),
                            onPressed: _tracking ? null : () => _trackComplaint(),
                            child: Text(_tracking ? '...' : 'Track'),
                          ),
                        ],
                      ),
                      if (_tracked != null) ...[
                        const SizedBox(height: 14),
                        Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: RechargColors.bg,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: RechargColors.line),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'COMPLAINT TRACKING RESPONSE',
                                style: TextStyle(
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: 0.7,
                                  color: RechargColors.textMute,
                                ),
                              ),
                              const SizedBox(height: 8),
                              _KeyValRow(
                                'complaintAssigned',
                                (_tracked!['complaintAssigned'] ?? '—')
                                    .toString(),
                              ),
                              _KeyValRow(
                                'complaintId',
                                (_tracked!['complaintId'] ?? '—').toString(),
                                highlightCrimson: true,
                              ),
                              _KeyValRow(
                                'complaintStatus',
                                (_tracked!['complaintStatus'] ?? '—').toString(),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ],
                  ),
                ),

                // Recent Complaints list
                const SizedBox(height: 14),
                Material(
                  color: RechargColors.surface,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(18),
                    side: const BorderSide(color: RechargColors.line),
                  ),
                  clipBehavior: Clip.antiAlias,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
                        child: Text(
                          'Recent Complaints (${complaints.length})',
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w800,
                            color: RechargColors.text,
                          ),
                        ),
                      ),
                      const Divider(height: 1),
                      if (complaints.isEmpty)
                        const Padding(
                          padding: EdgeInsets.all(16),
                          child: Text(
                            'No complaints registered yet.',
                            style: TextStyle(
                              fontSize: 12.5,
                              color: RechargColors.textMute,
                            ),
                          ),
                        )
                      else
                        ...complaints.map(
                          (c) => ListTile(
                            onTap: () {
                              _trackCtrl.text = c.complaintId;
                              _trackComplaint(c.complaintId);
                            },
                            title: Text(
                              c.complaintId,
                              style: const TextStyle(
                                fontFamily: 'monospace',
                                fontSize: 13,
                                fontWeight: FontWeight.w800,
                                color: RechargColors.crimson,
                              ),
                            ),
                            subtitle: Text(
                              c.complaintDisposition,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(fontSize: 12),
                            ),
                            trailing: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 3,
                              ),
                              decoration: BoxDecoration(
                                color: RechargColors.surface2,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Text(
                                c.complaintStatus,
                                style: const TextStyle(
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}

class _RadioChoiceTile extends StatelessWidget {
  const _RadioChoiceTile({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 9),
        decoration: BoxDecoration(
          color: selected ? RechargColors.crimsonTint : Colors.white,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: selected ? RechargColors.crimson : RechargColors.line,
          ),
        ),
        child: Row(
          children: [
            Icon(
              selected
                  ? Icons.radio_button_checked_rounded
                  : Icons.radio_button_off_rounded,
              size: 16,
              color: selected ? RechargColors.crimson : RechargColors.textMute,
            ),
            const SizedBox(width: 6),
            Expanded(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w700,
                  color: selected ? RechargColors.crimson : RechargColors.text,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _KeyValRow extends StatelessWidget {
  const _KeyValRow(
    this.keyName,
    this.value, {
    this.highlightCrimson = false,
  });

  final String keyName;
  final String value;
  final bool highlightCrimson;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            keyName,
            style: const TextStyle(
              fontFamily: 'monospace',
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: RechargColors.textMute,
            ),
          ),
          const SizedBox(width: 10),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: TextStyle(
                fontFamily: 'monospace',
                fontSize: 12.5,
                fontWeight: FontWeight.w800,
                color: highlightCrimson
                    ? RechargColors.crimson
                    : RechargColors.text,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
