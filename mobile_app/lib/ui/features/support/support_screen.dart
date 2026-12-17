import 'package:flutter/material.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/theme.dart';
import '../../core/widgets/bharat_connect_marks.dart';

/// Live NPCI BBPS Help & Support Center wired to `api.recharg.co`.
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
  final _descCtrl = TextEditingController();
  final _trackCtrl = TextEditingController();

  late String _disposition;
  bool _submitting = false;
  bool _tracking = false;
  String? _bannerMsg;
  bool _bannerIsError = false;
  Map<String, dynamic>? _tracked;

  List<String> get _dispositions =>
      widget.store.meta?.dispositions ??
      const [
        'Transaction Successful, Amount Debited but services not received',
        'Erroneously paid in wrong account',
        'Duplicate Payment',
        'Bill Paid but Amount not adjusted or still showing due amount',
      ];

  @override
  void initState() {
    super.initState();
    _txnCtrl = TextEditingController(text: widget.initialTxnRefId ?? '');
    _disposition = _dispositions.first;
  }

  @override
  void dispose() {
    _txnCtrl.dispose();
    _descCtrl.dispose();
    _trackCtrl.dispose();
    super.dispose();
  }

  Future<void> _submitComplaint() async {
    final txnRef = _txnCtrl.text.trim();
    if (txnRef.isEmpty) {
      setState(() {
        _bannerIsError = true;
        _bannerMsg = 'Please enter a Transaction ID.';
      });
      return;
    }

    setState(() {
      _submitting = true;
      _bannerMsg = null;
    });

    final res = await widget.store.api.registerComplaint(
      txnRefId: txnRef,
      complaintDisposition: _disposition,
      complaintDesc:
          _descCtrl.text.trim().isEmpty ? _disposition : _descCtrl.text.trim(),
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
    setState(() {
      _bannerIsError = false;
      _bannerMsg = 'Ticket raised! BBPS Complaint ID: $cid';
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

    final res = await widget.store.api.trackComplaint(id);
    if (!mounted) return;
    setState(() => _tracking = false);

    if (!res.ok || res.data?['complaintResponseCode'] != '000') {
      setState(() {
        _tracked = null;
        _bannerIsError = true;
        _bannerMsg = res.error ?? 'Complaint ID not found.';
      });
      return;
    }

    setState(() => _tracked = res.data);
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
            title: const Text(
              'Help & Support Center',
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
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
              // Clean White Hero Banner matching Bharat Connect branding
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: RechargColors.line),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 46,
                      height: 46,
                      decoration: const BoxDecoration(
                        shape: BoxShape.circle,
                        color: RechargColors.crimson,
                      ),
                      child: const Icon(
                        Icons.support_agent_rounded,
                        color: Colors.white,
                        size: 24,
                      ),
                    ),
                    const SizedBox(width: 12),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '24×7 Bharat Connect Care',
                            style: TextStyle(
                              color: RechargColors.text,
                              fontSize: 15.5,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          SizedBox(height: 3),
                          Text(
                            'Raise NPCI CMS complaints or track existing tickets live.',
                            style: TextStyle(
                              color: RechargColors.textDim,
                              fontSize: 12,
                            ),
                          ),
                        ],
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

              // Raise Ticket Card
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
                    const Row(
                      children: [
                        Expanded(
                          child: Text(
                            'Raise a Complaint',
                            style: TextStyle(
                              fontSize: 15.5,
                              fontWeight: FontWeight.w800,
                              color: RechargColors.text,
                            ),
                          ),
                        ),
                        BharatConnectLogoMark(height: 24),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _txnCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Transaction ID *',
                        hintText: 'e.g. CC016348BAAE35618726',
                      ),
                    ),
                    const SizedBox(height: 10),
                    DropdownButtonFormField<String>(
                      isExpanded: true,
                      initialValue: _dispositions.contains(_disposition)
                          ? _disposition
                          : _dispositions.first,
                      decoration: const InputDecoration(
                        labelText: 'What went wrong?',
                      ),
                      items: _dispositions
                          .map(
                            (d) => DropdownMenuItem(
                              value: d,
                              child: Text(
                                d,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontSize: 12.5),
                              ),
                            ),
                          )
                          .toList(),
                      onChanged: (v) {
                        if (v != null) setState(() => _disposition = v);
                      },
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: _descCtrl,
                      maxLines: 3,
                      maxLength: 255,
                      decoration: const InputDecoration(
                        labelText: 'Additional details (optional)',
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
                          _submitting ? 'SUBMITTING...' : 'SUBMIT COMPLAINT',
                          style: const TextStyle(fontWeight: FontWeight.w800),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.all(11),
                      decoration: BoxDecoration(
                        color: RechargColors.bg,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Text(
                        'Cooling period: Instant (0 hrs) for Mobile Prepaid, DTH & FASTag. After 24 hrs for Electricity, Gas, Credit Card & other bills.',
                        style: TextStyle(
                          fontSize: 11.5,
                          color: RechargColors.textDim,
                          height: 1.4,
                        ),
                      ),
                    ),
                  ],
                ),
              ),

              // Track Ticket Card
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
                    const Row(
                      children: [
                        Expanded(
                          child: Text(
                            'Complaint Status',
                            style: TextStyle(
                              fontSize: 15.5,
                              fontWeight: FontWeight.w800,
                              color: RechargColors.text,
                            ),
                          ),
                        ),
                        BharatConnectLogoMark(height: 24),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _trackCtrl,
                            decoration: const InputDecoration(
                              hintText: 'Complaint ID (e.g. CC01...)',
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
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: RechargColors.crimsonTint,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: RechargColors.crimsonBorder,
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  (_tracked!['complaintId'] ?? '').toString(),
                                  style: const TextStyle(
                                    fontFamily: 'monospace',
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 8,
                                    vertical: 3,
                                  ),
                                  decoration: BoxDecoration(
                                    color: RechargColors.crimson,
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Text(
                                    (_tracked!['complaintStatus'] ?? '')
                                        .toString(),
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 10.5,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text(
                              (_tracked!['complaintRemarks'] ?? '').toString(),
                              style: const TextStyle(
                                fontSize: 12,
                                color: RechargColors.textDim,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ],
                ),
              ),

              // My Support Tickets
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
                        'My Support Tickets (${complaints.length})',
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
                          'No support tickets raised yet.',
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
          ),
        );
      },
    );
  }
}
