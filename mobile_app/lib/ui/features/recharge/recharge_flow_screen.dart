import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../data/models/bbps_models.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../../data/services/receipt_pdf_service.dart';
import '../../core/formatters.dart';
import '../../core/theme.dart';
import '../../core/widgets/bharat_connect_marks.dart';
import '../../core/widgets/operator_badge.dart';
import '../support/support_screen.dart';

class _PaymentModeOption {
  const _PaymentModeOption(this.id, this.label, this.placeholder);
  final String id;
  final String label;
  final String placeholder;
}

const _paymentModes = [
  _PaymentModeOption('UPI', 'UPI', 'ramesh@upi'),
  _PaymentModeOption('Debit Card', 'Debit Card', '4049|ICICI'),
  _PaymentModeOption('Credit Card', 'Credit Card', '1870|HDFC'),
  _PaymentModeOption('Wallet', 'Wallet', 'Recharg|9892506507'),
  _PaymentModeOption('Bharat QR', 'Bharat QR', 'merchant@upi'),
];

const _quickAmounts = [200, 500, 1000, 2000, 5000];

/// Full BBPS Recharge & Bill Payment screen wired to live `api.recharg.co`:
/// - Mobile Prepaid: phone-number-first auto-operator detection (no operator grid)
/// - Airtel/Dadapay-style Recharge Packs with crimson ribbon & expandable details
/// - Live Bill Fetch, Account Validation, CCF1 Convenience Fee calculation
/// - B-Assured Receipt screen
class RechargeFlowScreen extends StatefulWidget {
  const RechargeFlowScreen({
    super.key,
    required this.store,
    this.initialCategory = 'Mobile Prepaid',
    this.initialBillerId,
  });

  final RechargStore store;
  final String initialCategory;
  final String? initialBillerId;

  @override
  State<RechargeFlowScreen> createState() => _RechargeFlowScreenState();
}

class _RechargeFlowScreenState extends State<RechargeFlowScreen> {
  late String _category;
  String? _selectedBillerId;

  final _mobileCtrl = TextEditingController();
  final _amountCtrl = TextEditingController();
  final _payerAcctCtrl = TextEditingController(text: 'ramesh@upi');
  final _payerNameCtrl = TextEditingController(text: 'Ramesh Agrawal');
  final _payerMobileCtrl = TextEditingController(text: '9892506507');
  final _payerEmailCtrl = TextEditingController(text: 'ramesh@example.com');
  final _planSearchCtrl = TextEditingController();
  final _receiptScrollCtrl = ScrollController();

  final Map<String, TextEditingController> _paramCtrls = {};
  final Map<String, String> _paramValues = {};

  bool _detectingOperator = false;
  OperatorLookupResult? _detectedOp;
  String _lastLookedUpMobile = '';

  String _planTab = 'ALL';
  String? _selectedPlanId;
  String? _expandedPlanId;

  String _paymentMode = 'UPI';
  Map<String, dynamic>? _fetchedBill;
  Map<String, dynamic>? _ccf1Data;
  String? _validationRef;
  Map<String, dynamic>? _receipt;

  String _flowStep = 'fetch'; // 'fetch' (c) -> 'confirm' (d) -> 'success' (e) -> 'receipt' (f)
  String _selectedAmountOption = 'FULL';

  bool _loadingFetch = false;
  bool _loadingValidate = false;
  bool _loadingPay = false;
  String? _errorMsg;
  Timer? _splashTimer;

  bool get _isMobilePrepaid => _category == 'Mobile Prepaid';

  List<Biller> get _categoryBillers =>
      widget.store.billersForCategory(_category);

  Biller? get _selectedBiller {
    if (_selectedBillerId != null && _selectedBillerId!.isNotEmpty) {
      for (final b in _categoryBillers) {
        if (b.billerId == _selectedBillerId) return b;
      }
    }
    if (_isMobilePrepaid) return null;
    return _categoryBillers.isNotEmpty ? _categoryBillers.first : null;
  }

  List<PlanItem> get _billerPlans {
    final b = _selectedBiller;
    if (b == null) return const [];
    return widget.store.plansForBiller(b.billerId);
  }

  @override
  void initState() {
    super.initState();
    _category = widget.initialCategory;
    _selectedBillerId = widget.initialBillerId;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _syncBillerDefaults();
    });
  }

  @override
  void dispose() {
    _splashTimer?.cancel();
    _mobileCtrl.dispose();
    _amountCtrl.dispose();
    _payerAcctCtrl.dispose();
    _payerNameCtrl.dispose();
    _payerMobileCtrl.dispose();
    _payerEmailCtrl.dispose();
    _planSearchCtrl.dispose();
    _receiptScrollCtrl.dispose();
    for (final c in _paramCtrls.values) {
      c.dispose();
    }
    super.dispose();
  }

  void _selectCategory(String newCat) {
    setState(() {
      _category = newCat;
      _selectedBillerId = null;
      _detectedOp = null;
      _lastLookedUpMobile = '';
      _mobileCtrl.clear();
      _fetchedBill = null;
      _ccf1Data = null;
      _validationRef = null;
      _flowStep = 'fetch';
      _selectedAmountOption = 'FULL';
      _errorMsg = null;
      _planTab = 'ALL';
      _selectedPlanId = null;
      _expandedPlanId = null;
    });
    _syncBillerDefaults();
  }

  void _syncBillerDefaults() {
    final biller = _selectedBiller;
    if (biller == null) {
      if (_isMobilePrepaid) {
        _amountCtrl.clear();
      }
      return;
    }

    for (final p in biller.inputParams) {
      final lower = p.paramName.toLowerCase();
      String defaultVal = _paramValues[p.paramName] ?? '';
      if (lower.contains('mobile')) {
        defaultVal = _mobileCtrl.text.isNotEmpty
            ? _mobileCtrl.text
            : (_payerMobileCtrl.text.isNotEmpty ? _payerMobileCtrl.text : '');
      } else if (p.options.isNotEmpty) {
        final circle = _detectedOp?.circle ?? '';
        final match = p.options.where(
          (o) => o.toLowerCase() == circle.toLowerCase(),
        );
        defaultVal = match.isNotEmpty ? match.first : p.options.first;
      } else if (defaultVal.isEmpty) {
        if (lower.contains('dob')) {
          defaultVal = '20/10/1998';
        } else if (lower.contains('contribution')) {
          defaultVal = '1000';
        } else if (lower.contains('vehicle')) {
          defaultVal = 'MH12AB1234';
        } else if (lower.contains('last 4')) {
          defaultVal = '4049';
        } else if (p.minLength >= 10) {
          defaultVal = '1' * p.minLength;
        } else {
          defaultVal = '90883000';
        }
      }
      _paramValues[p.paramName] = defaultVal;
      _paramCtrls.putIfAbsent(
        p.paramName,
        () => TextEditingController(text: defaultVal),
      );
      _paramCtrls[p.paramName]!.text = defaultVal;
    }

    final plans = widget.store.plansForBiller(biller.billerId);
    if (plans.isNotEmpty) {
      _selectedPlanId = plans.first.planId;
      _amountCtrl.text = plans.first.amountInRupees.toStringAsFixed(0);
    } else if (biller.isFetchMandatory) {
      _amountCtrl.clear();
    } else {
      _amountCtrl.text = '500';
    }

    if (biller.isCreditCard &&
        (_paymentMode == 'Credit Card' || _paymentMode == 'Wallet')) {
      _paymentMode = 'UPI';
      _payerAcctCtrl.text = 'ramesh@upi';
    }

    setState(() {});
    _recomputeCcf1();
  }

  Future<void> _onMobileChanged(String raw) async {
    final digits = raw.replaceAll(RegExp(r'\D'), '');
    if (digits.length < 10) {
      if (_detectedOp != null || _selectedBillerId != null) {
        setState(() {
          _detectedOp = null;
          _lastLookedUpMobile = '';
          _selectedBillerId = null;
          _selectedPlanId = null;
          _amountCtrl.clear();
        });
      }
      return;
    }
    if (!RegExp(r'^[6-9]\d{9}$').hasMatch(digits) ||
        digits == _lastLookedUpMobile) {
      return;
    }

    _lastLookedUpMobile = digits;
    setState(() {
      _detectingOperator = true;
      _errorMsg = null;
    });

    final res = await widget.store.api.lookupOperator(digits);
    if (!mounted) return;

    setState(() => _detectingOperator = false);
    if (res.ok && res.data != null && res.data!.found) {
      setState(() {
        _detectedOp = res.data;
        _selectedBillerId = res.data!.billerId;
        _payerMobileCtrl.text = digits;
      });
      _syncBillerDefaults();
    } else {
      setState(() {
        _errorMsg = res.error ?? 'Could not auto-detect operator for $digits.';
      });
    }
  }

  List<Map<String, String>> _buildInputParams() {
    final biller = _selectedBiller;
    if (biller == null) return const [];
    return biller.inputParams.map((p) {
      final isMob = _isMobilePrepaid && p.paramName.toLowerCase().contains('mobile');
      final val = isMob
          ? _mobileCtrl.text.trim()
          : (_paramValues[p.paramName] ?? _paramCtrls[p.paramName]?.text ?? '')
              .trim();
      return {'paramName': p.paramName, 'paramValue': val};
    }).toList();
  }

  Future<void> _recomputeCcf1() async {
    final biller = _selectedBiller;
    final fee = biller?.interchangeFeeCCF1;
    final amt = double.tryParse(_amountCtrl.text.trim()) ?? 0;
    if (fee == null || fee.feeCode != 'CCF1' || amt <= 0) {
      if (_ccf1Data != null) setState(() => _ccf1Data = null);
      return;
    }
    final res = await widget.store.api.calculateCCF1(
      amountInPaise: (amt * 100).round(),
      flatFee: fee.flatFee,
      percentFee: fee.percentFee,
    );
    if (mounted && res.ok) {
      setState(() => _ccf1Data = res.data);
    }
  }

  Map<String, String> _buildAgentDeviceInfo() {
    final os = Theme.of(context).platform == TargetPlatform.iOS
        ? 'ios'
        : 'android';
    return {
      'initChannel': 'MOB',
      'ip': '192.168.1.45',
      'imei': '356938035643809',
      'os': os,
      'app': 'recharg-bbps',
    };
  }

  Future<void> _handleFetchBill() async {
    final biller = _selectedBiller;
    if (biller == null) return;
    setState(() {
      _loadingFetch = true;
      _errorMsg = null;
    });

    final res = await widget.store.api.fetchBill({
      'billerId': biller.billerId,
      'agentDeviceInfo': _buildAgentDeviceInfo(),
      'customerInfo': {
        'customerMobile': _payerMobileCtrl.text.trim(),
        'customerEmail': _payerEmailCtrl.text.trim(),
      },
      'inputParams': _buildInputParams(),
    });

    if (!mounted) return;
    setState(() => _loadingFetch = false);

    if (!res.ok || res.data?['responseCode'] != '000') {
      setState(() {
        _errorMsg = res.error ?? 'Unable to fetch bill. Verify your details.';
      });
      return;
    }

    final br = res.data!['billerResponse'];
    setState(() {
      _fetchedBill = res.data;
      _selectedAmountOption = 'FULL';
      if (br is Map) {
        if (br['customerName'] != null) {
          _payerNameCtrl.text = br['customerName'].toString();
        }
        if (br['billAmount'] != null) {
          final paise = double.tryParse(br['billAmount'].toString()) ?? 0;
          _amountCtrl.text = (paise / 100).toStringAsFixed(2);
        }
      }
    });
    _recomputeCcf1();
  }

  Future<void> _handleValidate() async {
    final biller = _selectedBiller;
    if (biller == null) return;
    setState(() {
      _loadingValidate = true;
      _errorMsg = null;
    });

    final res = await widget.store.api.validateAccount({
      'billerId': biller.billerId,
      'inputParams': _buildInputParams(),
    });

    if (!mounted) return;
    setState(() => _loadingValidate = false);

    if (!res.ok || res.data?['responseCode'] != '000') {
      setState(() {
        _errorMsg =
            res.data?['complianceReason']?.toString() ??
            res.error ??
            'Account verification failed.';
      });
      return;
    }

    setState(() {
      _validationRef = res.data?['approvalRefNo']?.toString() ?? 'VERIFIED';
    });
  }

  void _proceedToConfirm() {
    final biller = _selectedBiller;
    if (biller == null) {
      setState(() => _errorMsg = 'Enter a mobile number or select a biller first.');
      return;
    }
    final amt = double.tryParse(_amountCtrl.text.trim()) ?? 0;
    if (amt <= 0) {
      setState(() => _errorMsg = 'Please select a pack or enter a valid amount.');
      return;
    }
    if (biller.isFetchMandatory && _fetchedBill == null) {
      setState(() => _errorMsg = 'Please tap "Fetch My Bill" before proceeding.');
      return;
    }
    setState(() {
      _errorMsg = null;
      _flowStep = 'confirm';
    });
  }

  String get _primaryCustomerNumber {
    final params = _buildInputParams();
    for (final p in params) {
      final val = (p['paramValue'] ?? '').trim();
      if (val.isNotEmpty) return val;
    }
    final mob = _mobileCtrl.text.trim();
    if (mob.isNotEmpty) return mob;
    final payerMob = _payerMobileCtrl.text.trim();
    return payerMob.isNotEmpty ? payerMob : '—';
  }

  Future<void> _handlePay() async {
    final biller = _selectedBiller;
    if (biller == null) {
      setState(() => _errorMsg = 'Enter a mobile number or select a biller first.');
      return;
    }

    final amt = double.tryParse(_amountCtrl.text.trim()) ?? 0;
    if (amt <= 0) {
      setState(() => _errorMsg = 'Please select a pack or enter a valid amount.');
      return;
    }
    if (biller.isFetchMandatory && _fetchedBill == null) {
      setState(() => _errorMsg = 'Please tap "Fetch My Bill" before paying.');
      return;
    }

    setState(() {
      _loadingPay = true;
      _errorMsg = null;
    });

    if (biller.billerSupportBillValidation == 'MANDATORY' &&
        _validationRef == null) {
      await _handleValidate();
      if (_validationRef == null) {
        setState(() => _loadingPay = false);
        return;
      }
    }

    final amountPaise = (amt * 100).round();
    final ccf1Paise = (_ccf1Data?['finalCCF1Paise'] as num?)?.toInt() ?? 0;
    final addnl = (_fetchedBill?['additionalInfo'] is Map)
        ? (_fetchedBill!['additionalInfo']['info'] ?? const [])
        : const [];

    final res = await widget.store.api.payBill({
      if (_fetchedBill?['requestId'] != null)
        'requestId': _fetchedBill!['requestId'],
      'billerId': biller.billerId,
      'flowType': 'B2C',
      'agentDeviceInfo': _buildAgentDeviceInfo(),
      'customerInfo': {
        'customerMobile': _payerMobileCtrl.text.trim(),
        'customerEmail': _payerEmailCtrl.text.trim(),
      },
      'remitterInfo': {
        'remitterName': _payerNameCtrl.text.trim().isEmpty
            ? 'Customer'
            : _payerNameCtrl.text.trim(),
        'paymentRefId': 'PAY${DateTime.now().millisecondsSinceEpoch % 10000000000}',
        'paymentAccountInfo': _payerAcctCtrl.text.trim(),
      },
      'inputParams': _buildInputParams(),
      'billerResponse': _fetchedBill?['billerResponse'],
      'additionalInfo': addnl,
      'amountInfo': {
        'amount': amountPaise,
        'currency': '356',
        'custConvFee': 0,
        'CCF1': ccf1Paise,
      },
      'paymentMethod': {
        'paymentMode': _paymentMode,
        'quickPay': biller.isFetchMandatory ? 'N' : 'Y',
        'splitPay': 'N',
      },
    });

    if (!mounted) return;
    setState(() => _loadingPay = false);

    if (!res.ok || res.data?['responseCode'] != '000') {
      setState(() {
        _errorMsg = res.error ?? 'Payment could not be completed.';
      });
      return;
    }

    final br = _fetchedBill?['billerResponse'];
    final billNumber = (br is Map ? br['billNumber'] : null)?.toString() ??
        res.data?['respBillNumber']?.toString() ??
        '—';
    final billDate = (br is Map ? br['billDate'] : null)?.toString() ??
        res.data?['respBillDate']?.toString() ??
        '—';
    final billPeriod = (br is Map ? br['billPeriod'] : null)?.toString() ??
        res.data?['respBillPeriod']?.toString() ??
        '—';
    final dueDate = (br is Map ? br['dueDate'] : null)?.toString() ??
        res.data?['respDueDate']?.toString() ??
        '—';
    final respCcfPaise =
        int.tryParse(res.data?['custConvFee']?.toString() ?? '') ?? ccf1Paise;
    final baseCcfRupees =
        (_ccf1Data?['baseCCF1Rupees'] as num?)?.toDouble() ?? 0.0;
    final finalCcfRupees =
        (_ccf1Data?['finalCCF1Rupees'] as num?)?.toDouble() ??
        (respCcfPaise / 100);
    final gstPaise = ((finalCcfRupees - baseCcfRupees).clamp(0.0, 1e9) * 100)
        .round();
    final baseCcfPaise = (respCcfPaise - gstPaise).clamp(0, respCcfPaise);

    // Stage 3: Play Bharat Connect MOGO sonic branding at the exact moment B Assured appears
    playBharatConnectMogoSound();

    _splashTimer?.cancel();
    setState(() {
      _receipt = {
        ...?res.data,
        'billerId': biller.billerId,
        'billerName': biller.billerName,
        'billerCategory': biller.billerCategory,
        'paymentMode': _paymentMode,
        'paymentChannel': 'MOB',
        'customerNumber': _primaryCustomerNumber,
        'registeredMobile': _payerMobileCtrl.text.trim().isNotEmpty
            ? _payerMobileCtrl.text.trim()
            : _mobileCtrl.text.trim(),
        'billNumber': billNumber,
        'billDate': billDate,
        'billPeriod': billPeriod,
        'dueDate': dueDate,
        'ccfTotalPaise': respCcfPaise,
        'baseCcfPaise': baseCcfPaise,
        'gstPaise': gstPaise,
        'txnStatus': 'SUCCESS',
        'submittedInputParams': _buildInputParams(),
        'paidAt': formatShortDateTime(DateTime.now()),
      };
      _flowStep = 'success_splash';
    });

    _splashTimer = Timer(const Duration(seconds: 3), () {
      if (!mounted) return;
      setState(() => _flowStep = 'success');
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (_receiptScrollCtrl.hasClients) {
          _receiptScrollCtrl.animateTo(
            0,
            duration: const Duration(milliseconds: 350),
            curve: Curves.easeOutCubic,
          );
        }
      });
    });

    widget.store.refreshAll();
  }

  @override
  Widget build(BuildContext context) {
    if (_receipt != null && _flowStep == 'success_splash') {
      return _buildPaymentSuccessSplashScreen();
    }
    if (_receipt != null && _flowStep == 'success') {
      return _buildPaymentSuccessScreen();
    }
    if (_receipt != null && _flowStep == 'receipt') {
      return _buildReceiptScreen();
    }
    if (_flowStep == 'confirm' && _selectedBiller != null) {
      return _buildBillConfirmScreen();
    }

    final biller = _selectedBiller;
    final plans = _billerPlans;
    final planCategories = <String>{
      'ALL',
      ...plans.map((p) => p.categoryType),
    }.toList();

    final searchQ = _planSearchCtrl.text.trim().toLowerCase();
    final visiblePlans = plans.where((p) {
      final tabMatch = _planTab == 'ALL' || p.categoryType == _planTab;
      final qMatch =
          searchQ.isEmpty ||
          p.amountInRupees.toStringAsFixed(0).contains(searchQ) ||
          p.planDesc.toLowerCase().contains(searchQ) ||
          p.categorySubType.toLowerCase().contains(searchQ);
      return tabMatch && qMatch;
    }).toList();

    final payable =
        (_ccf1Data?['totalPayableRupees'] as num?)?.toDouble() ??
        (double.tryParse(_amountCtrl.text.trim()) ?? 0);

    return Scaffold(
      backgroundColor: RechargColors.bg,
      appBar: AppBar(
        backgroundColor: RechargColors.surface,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              _category,
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w800,
                color: RechargColors.text,
              ),
            ),
            Text(
              biller?.billerName ?? 'Auto-detect operator on 10 digits',
              style: const TextStyle(
                fontSize: 11.5,
                color: RechargColors.textMute,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
        actions: const [
          Padding(
            padding: EdgeInsets.only(right: 14),
            child: Center(child: BharatConnectLogoMark(height: 28)),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 110),
        children: [
          // Horizontal Category Switcher Chips
          SizedBox(
            height: 38,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: kServiceCategories.length,
              separatorBuilder: (_, _) => const SizedBox(width: 8),
              itemBuilder: (context, idx) {
                final cat = kServiceCategories[idx];
                final active = cat.key == _category;
                return GestureDetector(
                  onTap: () => _selectCategory(cat.key),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    decoration: BoxDecoration(
                      color: active
                          ? RechargColors.crimson
                          : RechargColors.surface,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: active
                            ? RechargColors.crimson
                            : RechargColors.line,
                      ),
                    ),
                    child: Row(
                      children: [
                        Icon(
                          cat.icon,
                          size: 15,
                          color: active ? Colors.white : RechargColors.textDim,
                        ),
                        const SizedBox(width: 6),
                        Text(
                          cat.label,
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: active
                                ? Colors.white
                                : RechargColors.textDim,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),

          if (_errorMsg != null) ...[
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: RechargColors.dangerBg,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: RechargColors.crimsonBorder),
              ),
              child: Row(
                children: [
                  const Icon(
                    Icons.error_outline_rounded,
                    size: 18,
                    color: RechargColors.danger,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      _errorMsg!,
                      style: const TextStyle(
                        fontSize: 12.5,
                        color: RechargColors.crimsonDark,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],

          const SizedBox(height: 14),

          // Main Input Card
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: RechargColors.surface,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: RechargColors.line),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (_isMobilePrepaid) ...[
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Mobile Number *',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w700,
                          color: RechargColors.text,
                        ),
                      ),
                      if (_detectingOperator)
                        const Row(
                          children: [
                            SizedBox(
                              width: 12,
                              height: 12,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: RechargColors.crimson,
                              ),
                            ),
                            SizedBox(width: 6),
                            Text(
                              'Fetching operator...',
                              style: TextStyle(
                                fontSize: 11.5,
                                fontWeight: FontWeight.w700,
                                color: RechargColors.crimson,
                              ),
                            ),
                          ],
                        )
                      else if (_detectedOp != null)
                        const Text(
                          'Auto-detected ✓',
                          style: TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w700,
                            color: RechargColors.success,
                          ),
                        )
                      else
                        const Text(
                          'Operator auto-fetches on 10 digits',
                          style: TextStyle(
                            fontSize: 11,
                            color: RechargColors.textMute,
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _mobileCtrl,
                    keyboardType: TextInputType.phone,
                    maxLength: 10,
                    onChanged: _onMobileChanged,
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      fontFamily: 'monospace',
                    ),
                    decoration: InputDecoration(
                      counterText: '',
                      hintText: 'Enter 10-digit number (e.g. 8788626281)',
                      prefixIcon: const Icon(Icons.smartphone_rounded, size: 19),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide: const BorderSide(color: RechargColors.line),
                      ),
                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide: const BorderSide(
                          color: RechargColors.crimson,
                          width: 1.5,
                        ),
                      ),
                    ),
                  ),

                  if (_detectedOp != null && biller != null) ...[
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: RechargColors.successBg,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: RechargColors.success.withValues(alpha: 0.3),
                        ),
                      ),
                      child: Row(
                        children: [
                          OperatorBadge(
                            billerId: biller.billerId,
                            name: biller.displayName,
                            size: 36,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _detectedOp!.operatorFullName,
                                  style: const TextStyle(
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w800,
                                    color: RechargColors.text,
                                  ),
                                ),
                                Text(
                                  _detectedOp!.circleFullName,
                                  style: const TextStyle(
                                    fontSize: 11.5,
                                    color: RechargColors.textDim,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: const Text(
                              'LIVE',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w800,
                                color: RechargColors.success,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ] else ...[
                  // Operator Picker for non-Mobile Prepaid categories
                  if (_categoryBillers.isNotEmpty) ...[
                    const Text(
                      'Select Provider / Biller',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w700,
                        color: RechargColors.text,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: _categoryBillers.map((b) {
                        final selected = biller?.billerId == b.billerId;
                        return GestureDetector(
                          onTap: () {
                            setState(() {
                              _selectedBillerId = b.billerId;
                              _fetchedBill = null;
                              _validationRef = null;
                            });
                            _syncBillerDefaults();
                          },
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 11,
                              vertical: 9,
                            ),
                            decoration: BoxDecoration(
                              color: selected
                                  ? RechargColors.crimsonTint
                                  : RechargColors.bg,
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(
                                color: selected
                                    ? RechargColors.crimson
                                    : RechargColors.line,
                                width: selected ? 1.5 : 1,
                              ),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                OperatorBadge(
                                  billerId: b.billerId,
                                  name: b.displayName,
                                  size: 28,
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  b.displayName,
                                  style: TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w700,
                                    color: selected
                                        ? RechargColors.crimson
                                        : RechargColors.text,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 14),
                  ],

                  // Dynamic BBPS Input Params
                  if (biller != null)
                    ...biller.inputParams.map((p) {
                      final opts = p.options;
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${p.paramName}${p.isOptional ? '' : ' *'}',
                              style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: RechargColors.text,
                              ),
                            ),
                            const SizedBox(height: 6),
                            if (opts.isNotEmpty)
                              DropdownButtonFormField<String>(
                                initialValue: opts.contains(_paramValues[p.paramName])
                                    ? _paramValues[p.paramName]
                                    : opts.first,
                                items: opts
                                    .map(
                                      (o) => DropdownMenuItem(
                                        value: o,
                                        child: Text(o),
                                      ),
                                    )
                                    .toList(),
                                onChanged: (v) {
                                  if (v != null) {
                                    setState(() => _paramValues[p.paramName] = v);
                                  }
                                },
                              )
                            else
                              TextField(
                                controller: _paramCtrls.putIfAbsent(
                                  p.paramName,
                                  () => TextEditingController(
                                    text: _paramValues[p.paramName] ?? '',
                                  ),
                                ),
                                keyboardType: p.dataType == 'NUMERIC'
                                    ? TextInputType.number
                                    : TextInputType.text,
                                onChanged: (v) => _paramValues[p.paramName] = v,
                                style: const TextStyle(
                                  fontFamily: 'monospace',
                                  fontWeight: FontWeight.w600,
                                ),
                                decoration: InputDecoration(
                                  hintText: 'Enter ${p.paramName}',
                                ),
                              ),
                          ],
                        ),
                      );
                    }),
                ],

                // Live Bill Fetch or Account Verify button
                if (biller != null && biller.supportsFetch) ...[
                  const SizedBox(height: 8),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(
                        foregroundColor: RechargColors.ink,
                        side: const BorderSide(
                          color: RechargColors.ink,
                          width: 1.4,
                        ),
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      onPressed: _loadingFetch ? null : _handleFetchBill,
                      icon: _loadingFetch
                          ? const SizedBox(
                              width: 15,
                              height: 15,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Icon(Icons.find_in_page_rounded, size: 18),
                      label: Text(
                        _loadingFetch ? 'FETCHING LIVE BILL...' : 'FETCH MY BILL',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 0.6,
                        ),
                      ),
                    ),
                  ),
                ] else if (biller != null && biller.supportsValidation) ...[
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      OutlinedButton.icon(
                        onPressed: _loadingValidate ? null : _handleValidate,
                        icon: const Icon(Icons.verified_user_outlined, size: 16),
                        label: Text(
                          _loadingValidate ? 'Verifying...' : 'Verify Account',
                        ),
                      ),
                      if (_validationRef != null) ...[
                        const SizedBox(width: 10),
                        const Text(
                          'Verified ✓',
                          style: TextStyle(
                            color: RechargColors.success,
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                    ],
                  ),
                ],

                // Live Fetched Bill Card
                if (_fetchedBill != null &&
                    _fetchedBill!['billerResponse'] is Map) ...[
                  const SizedBox(height: 12),
                  _buildFetchedBillBanner(
                    _fetchedBill!['billerResponse'] as Map,
                  ),
                ],

                // Amount Input
                const SizedBox(height: 14),
                const Text(
                  'Amount (₹) *',
                  style: TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w700,
                    color: RechargColors.text,
                  ),
                ),
                const SizedBox(height: 6),
                TextField(
                  controller: _amountCtrl,
                  keyboardType: const TextInputType.numberWithOptions(
                    decimal: true,
                  ),
                  readOnly: biller?.isFetchMandatory == true &&
                      biller?.billerPaymentExactness == 'Exact',
                  onChanged: (_) {
                    setState(() => _selectedPlanId = null);
                    _recomputeCcf1();
                  },
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w800,
                    fontFamily: 'monospace',
                  ),
                  decoration: InputDecoration(
                    prefixText: '₹ ',
                    hintText: biller?.isFetchMandatory == true
                        ? 'Tap "Fetch My Bill" above'
                        : 'Enter amount',
                  ),
                ),

                // Quick Top-Up Chips (when no plans and not fetch-mandatory)
                if (biller != null &&
                    plans.isEmpty &&
                    !biller.isFetchMandatory) ...[
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: _quickAmounts.map((amt) {
                      final active = _amountCtrl.text == '$amt';
                      return GestureDetector(
                        onTap: () {
                          setState(() => _amountCtrl.text = '$amt');
                          _recomputeCcf1();
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 13,
                            vertical: 7,
                          ),
                          decoration: BoxDecoration(
                            color: active
                                ? RechargColors.crimsonTint
                                : RechargColors.surface2,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                              color: active
                                  ? RechargColors.crimson
                                  : RechargColors.line,
                            ),
                          ),
                          child: Text(
                            '₹$amt',
                            style: TextStyle(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w800,
                              color: active
                                  ? RechargColors.crimson
                                  : RechargColors.text,
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                ],

                // CCF1 Convenience Fee Breakdown
                if (_ccf1Data != null) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: RechargColors.warnBg,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: RechargColors.warn.withValues(alpha: 0.35),
                      ),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'NBBL CCF1 + 18% GST',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: RechargColors.text,
                          ),
                        ),
                        Text(
                          'Fee ₹${((_ccf1Data!['finalCCF1Rupees'] as num?) ?? 0).toStringAsFixed(2)} · Total ₹${((_ccf1Data!['totalPayableRupees'] as num?) ?? 0).toStringAsFixed(2)}',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w800,
                            color: RechargColors.crimson,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),

          // Airtel / Dadapay-style Recharge Packs Section
          if (plans.isNotEmpty) ...[
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${biller?.displayName ?? ''} Recharge Packs',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: RechargColors.text,
                  ),
                ),
                Text(
                  '${visiblePlans.length} packs',
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: RechargColors.textMute,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _planSearchCtrl,
              onChanged: (_) => setState(() {}),
              decoration: const InputDecoration(
                hintText: 'Search ₹, data, or validity...',
                prefixIcon: Icon(Icons.search_rounded, size: 19),
              ),
            ),
            const SizedBox(height: 10),
            SizedBox(
              height: 34,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: planCategories.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (context, i) {
                  final tab = planCategories[i];
                  final active = _planTab == tab;
                  return GestureDetector(
                    onTap: () => setState(() => _planTab = tab),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 13),
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: active ? RechargColors.ink : RechargColors.surface,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: active ? RechargColors.ink : RechargColors.line,
                        ),
                      ),
                      child: Text(
                        tab == 'ALL' ? 'All Packs' : tab,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: active ? Colors.white : RechargColors.textDim,
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 12),
            ...visiblePlans.asMap().entries.map((entry) {
              return _buildPackCard(entry.value, entry.key == 0);
            }),
          ] else if (_isMobilePrepaid && biller == null) ...[
            const SizedBox(height: 14),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: RechargColors.surface,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: RechargColors.line),
              ),
              child: const Row(
                children: [
                  Icon(
                    Icons.auto_awesome_rounded,
                    color: RechargColors.crimson,
                  ),
                  SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'Enter a 10-digit Indian mobile number above — your operator, circle, and matching recharge packs will load automatically.',
                      style: TextStyle(
                        fontSize: 12.5,
                        color: RechargColors.textDim,
                        height: 1.4,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],

          // Payment Method Card
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: RechargColors.surface,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: RechargColors.line),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Payment Method',
                  style: TextStyle(
                    fontSize: 14.5,
                    fontWeight: FontWeight.w800,
                    color: RechargColors.text,
                  ),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _paymentModes.map((m) {
                    final disabled = biller?.isCreditCard == true &&
                        (m.id == 'Credit Card' || m.id == 'Wallet');
                    final active = _paymentMode == m.id;
                    return GestureDetector(
                      onTap: disabled
                          ? null
                          : () {
                              setState(() {
                                _paymentMode = m.id;
                                _payerAcctCtrl.text = m.placeholder;
                              });
                            },
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 8,
                        ),
                        decoration: BoxDecoration(
                          color: disabled
                              ? RechargColors.surface2
                              : active
                              ? RechargColors.crimsonTint
                              : RechargColors.surface,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                            color: disabled
                                ? RechargColors.line
                                : active
                                ? RechargColors.crimson
                                : RechargColors.line,
                          ),
                        ),
                        child: Text(
                          m.label,
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: disabled
                                ? RechargColors.textMute
                                : active
                                ? RechargColors.crimson
                                : RechargColors.text,
                          ),
                        ),
                      ),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _payerAcctCtrl,
                  decoration: InputDecoration(
                    labelText: _paymentMode == 'UPI' || _paymentMode == 'Bharat QR'
                        ? 'UPI ID (VPA)'
                        : '$_paymentMode Details',
                  ),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _payerNameCtrl,
                        decoration: const InputDecoration(labelText: 'Full Name'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: TextField(
                        controller: _payerMobileCtrl,
                        keyboardType: TextInputType.phone,
                        decoration: const InputDecoration(
                          labelText: 'Receipt Mobile',
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
          decoration: BoxDecoration(
            color: RechargColors.surface,
            border: const Border(top: BorderSide(color: RechargColors.line)),
            boxShadow: [
              BoxShadow(
                color: RechargColors.ink.withValues(alpha: 0.08),
                blurRadius: 16,
                offset: const Offset(0, -4),
              ),
            ],
          ),
          child: SizedBox(
            width: double.infinity,
            height: 50,
            child: FilledButton.icon(
              style: FilledButton.styleFrom(
                backgroundColor: RechargColors.ink,
                disabledBackgroundColor: RechargColors.textMute,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
              onPressed: _proceedToConfirm,
              icon: const Icon(Icons.arrow_forward_rounded, size: 17),
              label: Text(
                'PROCEED TO CONFIRM ${formatInr(payable)}',
                style: const TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.6,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Screen (c): Fetched Bill Card displaying all 12 requested fields (a–l)
  Widget _buildFetchedBillBanner(Map br) {
    final biller = _selectedBiller;
    final paise = int.tryParse(br['billAmount']?.toString() ?? '0') ?? 0;
    final ccfRupees = (_ccf1Data?['finalCCF1Rupees'] as num?)?.toDouble() ?? 0.0;
    final amtRupees = double.tryParse(_amountCtrl.text.trim()) ?? (paise / 100);
    final totalRupees =
        (_ccf1Data?['totalPayableRupees'] as num?)?.toDouble() ??
        (amtRupees + ccfRupees);

    final rawOpts = (br['amountOptions'] as List?) ?? const [];
    final amountOptions = <Map<String, dynamic>>[
      {'key': 'FULL', 'label': 'Bill Amount (Full Due)', 'paise': paise},
      for (var i = 0; i < rawOpts.length; i++)
        if (rawOpts[i] is Map)
          {
            'key': 'OPT_$i',
            'label':
                (rawOpts[i]['amountName'] ?? 'Option ${i + 1}').toString(),
            'paise':
                int.tryParse(rawOpts[i]['amountValue']?.toString() ?? '0') ?? 0,
          },
    ];
    final isCreditCard = biller?.isCreditCard ?? false;

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: RechargColors.line),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _ReceiptRow('Biller Name', biller?.billerName ?? '—'),
          _ReceiptRow(
            'Customer Name',
            (br['customerName'] ?? _payerNameCtrl.text).toString(),
          ),
          _ReceiptRow('Customer Number', _primaryCustomerNumber, mono: true),
          _ReceiptRow('Bill Date', (br['billDate'] ?? '—').toString(), mono: true),
          _ReceiptRow('Bill Period', (br['billPeriod'] ?? '—').toString()),
          _ReceiptRow(
            'Bill Number',
            (br['billNumber'] ?? '—').toString(),
            mono: true,
          ),
          _ReceiptRow('Due Date', (br['dueDate'] ?? '—').toString(), mono: true),
          _ReceiptRow('Bill Amount', formatPaise(paise)),
          _ReceiptRow(
            'Customer Convenience Fees',
            '₹${ccfRupees.toStringAsFixed(2)}',
          ),
          _ReceiptRow('Total Amount', '₹${totalRupees.toStringAsFixed(2)}'),
          const Divider(height: 16, color: RechargColors.line),
          const Text(
            'Payment Mode',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w700,
              color: RechargColors.text,
            ),
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: _paymentModes.map((m) {
              final disabled =
                  isCreditCard && (m.id == 'Credit Card' || m.id == 'Wallet');
              final active = _paymentMode == m.id;
              return GestureDetector(
                onTap: disabled
                    ? null
                    : () => setState(() {
                        _paymentMode = m.id;
                        _payerAcctCtrl.text = m.placeholder;
                      }),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: disabled
                        ? RechargColors.surface2
                        : active
                        ? RechargColors.crimsonTint
                        : Colors.white,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: active ? RechargColors.crimson : RechargColors.line,
                    ),
                  ),
                  child: Text(
                    m.label,
                    style: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: disabled
                          ? RechargColors.textMute
                          : active
                          ? RechargColors.crimson
                          : RechargColors.text,
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 12),
          const Text(
            'Multiple Amount Option',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w700,
              color: RechargColors.text,
            ),
          ),
          const SizedBox(height: 6),
          for (final opt in amountOptions)
            GestureDetector(
              onTap: () {
                final optPaise = opt['paise'] as int;
                setState(() {
                  _selectedAmountOption = opt['key'] as String;
                  _amountCtrl.text = (optPaise / 100).toStringAsFixed(2);
                });
                _recomputeCcf1();
              },
              child: Container(
                margin: const EdgeInsets.only(bottom: 6),
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 9,
                ),
                decoration: BoxDecoration(
                  color: _selectedAmountOption == opt['key']
                      ? RechargColors.crimsonTint
                      : RechargColors.bg,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: _selectedAmountOption == opt['key']
                        ? RechargColors.crimson
                        : RechargColors.line,
                  ),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        Icon(
                          _selectedAmountOption == opt['key']
                              ? Icons.radio_button_checked_rounded
                              : Icons.radio_button_off_rounded,
                          size: 16,
                          color: _selectedAmountOption == opt['key']
                              ? RechargColors.crimson
                              : RechargColors.textMute,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          opt['label'] as String,
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: RechargColors.text,
                          ),
                        ),
                      ],
                    ),
                    Text(
                      formatPaise(opt['paise'] as int),
                      style: const TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w800,
                        fontFamily: 'monospace',
                      ),
                    ),
                  ],
                ),
              ),
            ),
          if (amountOptions.length <= 1)
            Text(
              biller?.billerPaymentExactness == 'Exact'
                  ? 'Only exact bill amount payment is permitted by this biller.'
                  : 'You can also edit the Amount field below for custom payment.',
              style: const TextStyle(
                fontSize: 11,
                color: RechargColors.textMute,
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildPackCard(PlanItem pl, bool isFirst) {
    final chosen = _selectedPlanId == pl.planId;
    final expanded = _expandedPlanId == pl.planId;
    final showRibbon = isFirst || pl.has5G;
    final ribbon = pl.has5G
        ? 'Unlimited 5G + ${pl.dataSummary}'
        : '${pl.categoryType} · ${pl.validitySummary}';

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (showRibbon)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
              decoration: const BoxDecoration(
                color: RechargColors.crimsonDark,
                borderRadius: BorderRadius.vertical(top: Radius.circular(8)),
              ),
              child: Text(
                ribbon,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          Container(
            decoration: BoxDecoration(
              color: RechargColors.surface,
              borderRadius: showRibbon
                  ? const BorderRadius.only(
                      topRight: Radius.circular(14),
                      bottomLeft: Radius.circular(14),
                      bottomRight: Radius.circular(14),
                    )
                  : BorderRadius.circular(14),
              border: Border.all(
                color: chosen ? RechargColors.crimson : RechargColors.line,
                width: chosen ? 1.6 : 1,
              ),
            ),
            child: Column(
              children: [
                InkWell(
                  onTap: () {
                    setState(() {
                      _selectedPlanId = pl.planId;
                      _amountCtrl.text = pl.amountInRupees.toStringAsFixed(0);
                    });
                    _recomputeCcf1();
                  },
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(14, 13, 12, 12),
                    child: Row(
                      children: [
                        Expanded(
                          flex: 4,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                '₹${pl.amountInRupees.toStringAsFixed(0)}',
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w900,
                                  color: RechargColors.text,
                                ),
                              ),
                              Text(
                                pl.isUnlimited
                                    ? 'unlimited call'
                                    : pl.categoryType.toLowerCase(),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 11,
                                  color: RechargColors.textMute,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Expanded(
                          flex: 4,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                pl.dataSummary,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w800,
                                  color: RechargColors.text,
                                ),
                              ),
                              const Text(
                                'data / pack',
                                style: TextStyle(
                                  fontSize: 11,
                                  color: RechargColors.textMute,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Expanded(
                          flex: 3,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                pl.validitySummary,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w800,
                                  color: RechargColors.text,
                                ),
                              ),
                              const Text(
                                'validity',
                                style: TextStyle(
                                  fontSize: 11,
                                  color: RechargColors.textMute,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Icon(
                          Icons.chevron_right_rounded,
                          color: chosen
                              ? RechargColors.crimson
                              : RechargColors.ink,
                        ),
                      ],
                    ),
                  ),
                ),
                const Divider(height: 1),
                Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 9,
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 20,
                        height: 20,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: pl.has5G
                              ? RechargColors.crimson
                              : RechargColors.ink,
                        ),
                        child: Text(
                          pl.has5G ? '5G' : '★',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 8.5,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          pl.has5G
                              ? 'Unlimited 5G Data'
                              : pl.planDesc.split(',').first,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 11.5,
                            color: RechargColors.textDim,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                      if (chosen)
                        Container(
                          margin: const EdgeInsets.only(right: 8),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 7,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: RechargColors.crimsonTint,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: const Text(
                            'Selected',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              color: RechargColors.crimson,
                            ),
                          ),
                        ),
                      GestureDetector(
                        onTap: () => setState(
                          () => _expandedPlanId = expanded ? null : pl.planId,
                        ),
                        child: Text(
                          expanded ? 'HIDE' : 'VIEW DETAILS',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w800,
                            color: RechargColors.crimson,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                if (expanded)
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    decoration: const BoxDecoration(
                      color: RechargColors.bg,
                      borderRadius: BorderRadius.vertical(
                        bottom: Radius.circular(14),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          pl.planDesc,
                          style: const TextStyle(
                            fontSize: 12,
                            color: RechargColors.text,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Plan ID: ${pl.planId}',
                          style: const TextStyle(
                            fontSize: 11,
                            color: RechargColors.textMute,
                            fontFamily: 'monospace',
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  /// Screen (j): Payment Successful SMS preview dialog
  void _showPaymentSmsDialog(Map<String, dynamic> r) {
    final respAmt = int.tryParse(r['respAmount']?.toString() ?? '0') ?? 0;
    final ccfTotal =
        int.tryParse(
          (r['ccfTotalPaise'] ?? r['custConvFee'] ?? '0').toString(),
        ) ??
        0;
    final grandTotal = respAmt + ccfTotal;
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
                'Payment Successful SMS',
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
            'From: BH-BCONCT\nTo: +91 ${r['registeredMobile'] ?? '—'}\n\n'
            'Dear Customer, your Bharat Connect payment of ${formatPaise(grandTotal)} '
            'towards ${r['billerName'] ?? ''} (${r['customerNumber'] ?? '—'}) is '
            'SUCCESSFUL on ${r['paidAt'] ?? ''}.\n\n'
            'B-Connect Txn ID: ${r['txnRefId'] ?? ''}\n'
            'Approval Ref: ${r['approvalRefNumber'] ?? '—'}\n'
            'CCF: ${formatPaise(ccfTotal)}\n\n'
            'Thank you for paying with Recharg.',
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

  /// Screen (d): Bill Confirmation with single Bharat Connect logo at top-right
  Widget _buildBillConfirmScreen() {
    final biller = _selectedBiller!;
    final br = _fetchedBill?['billerResponse'] as Map?;
    final amtRupees = double.tryParse(_amountCtrl.text.trim()) ?? 0;
    final ccfRupees = (_ccf1Data?['finalCCF1Rupees'] as num?)?.toDouble() ?? 0.0;
    final totalRupees =
        (_ccf1Data?['totalPayableRupees'] as num?)?.toDouble() ??
        (amtRupees + ccfRupees);

    return Scaffold(
      backgroundColor: RechargColors.bg,
      appBar: AppBar(
        backgroundColor: RechargColors.surface,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          onPressed: _loadingPay
              ? null
              : () => setState(() => _flowStep = 'fetch'),
        ),
        title: const Text(
          'Bill Confirmation',
          style: TextStyle(
            fontSize: 16.5,
            fontWeight: FontWeight.w800,
            color: RechargColors.text,
          ),
        ),
        actions: const [
          Padding(
            padding: EdgeInsets.only(right: 14),
            child: Center(child: BharatConnectLogoMark(height: 28)),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 110),
        children: [
          if (_errorMsg != null) ...[
            Container(
              padding: const EdgeInsets.all(12),
              margin: const EdgeInsets.only(bottom: 12),
              decoration: BoxDecoration(
                color: RechargColors.dangerBg,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: RechargColors.crimsonBorder),
              ),
              child: Text(
                _errorMsg!,
                style: const TextStyle(
                  fontSize: 12.5,
                  color: RechargColors.crimsonDark,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: RechargColors.line),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    OperatorBadge(
                      billerId: biller.billerId,
                      name: biller.billerName,
                      size: 38,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            biller.billerCategory,
                            style: const TextStyle(
                              fontSize: 11,
                              color: RechargColors.textMute,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          Text(
                            biller.billerName,
                            style: const TextStyle(
                              fontSize: 14.5,
                              fontWeight: FontWeight.w800,
                              color: RechargColors.text,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const Divider(height: 22, color: RechargColors.line),
                _ReceiptRow('Biller Name', biller.billerName),
                _ReceiptRow(
                  'Customer Name',
                  (br?['customerName'] ?? _payerNameCtrl.text).toString(),
                ),
                _ReceiptRow(
                  'Customer Number',
                  _primaryCustomerNumber,
                  mono: true,
                ),
                if (br != null) ...[
                  _ReceiptRow(
                    'Bill Number',
                    (br['billNumber'] ?? '—').toString(),
                    mono: true,
                  ),
                  _ReceiptRow(
                    'Bill Date',
                    (br['billDate'] ?? '—').toString(),
                    mono: true,
                  ),
                  _ReceiptRow(
                    'Bill Period',
                    (br['billPeriod'] ?? '—').toString(),
                  ),
                  _ReceiptRow(
                    'Due Date',
                    (br['dueDate'] ?? '—').toString(),
                    mono: true,
                  ),
                ],
                _ReceiptRow('Payment Mode', _paymentMode),
                _ReceiptRow(
                  'Payment Account',
                  _payerAcctCtrl.text.trim(),
                  mono: true,
                ),
                _ReceiptRow(
                  'Receipt Mobile',
                  _payerMobileCtrl.text.trim(),
                  mono: true,
                ),
                const Divider(height: 18, color: RechargColors.line),
                _ReceiptRow('Bill Amount', '₹${amtRupees.toStringAsFixed(2)}'),
                _ReceiptRow(
                  'Customer Convenience Fees (CCF)',
                  '₹${ccfRupees.toStringAsFixed(2)}',
                ),
                _ReceiptRow(
                  'Total Amount Payable',
                  '₹${totalRupees.toStringAsFixed(2)}',
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
          decoration: const BoxDecoration(
            color: RechargColors.surface,
            border: Border(top: BorderSide(color: RechargColors.line)),
          ),
          child: Row(
            children: [
              Expanded(
                flex: 2,
                child: OutlinedButton(
                  style: OutlinedButton.styleFrom(
                    minimumSize: const Size(0, 50),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  onPressed: _loadingPay
                      ? null
                      : () => setState(() => _flowStep = 'fetch'),
                  child: const Text('Edit'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                flex: 5,
                child: SizedBox(
                  height: 50,
                  child: FilledButton.icon(
                    style: FilledButton.styleFrom(
                      backgroundColor: RechargColors.ink,
                      disabledBackgroundColor: RechargColors.textMute,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    onPressed: _loadingPay ? null : _handlePay,
                    icon: _loadingPay
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : const Icon(Icons.lock_rounded, size: 17),
                    label: Text(
                      _loadingPay
                          ? 'PROCESSING...'
                          : 'CONFIRM & PAY ${formatInr(totalRupees)}',
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  /// Card top header row: Biller logo on top-left and B Assured logo
  /// on top-right inside the Payment Successful / Bill Receipt card.
  Widget _buildStage3CardHeader({
    required String billerId,
    required String billerName,
    required String billerCategory,
  }) {
    return Column(
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            OperatorBadge(
              billerId: billerId,
              name: billerName,
              size: 25,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    billerName,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w800,
                      color: RechargColors.text,
                    ),
                  ),
                  Text(
                    billerCategory,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 11,
                      color: RechargColors.textMute,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 10),
            const BAssuredLogoMark(height: 64),
          ],
        ),
        const Padding(
          padding: EdgeInsets.symmetric(vertical: 14),
          child: Divider(height: 1, color: RechargColors.line),
        ),
      ],
    );
  }

  /// Stage 3 Post-Payment Confirmation: 3-second screen with larger B Assured logo before details
  Widget _buildPaymentSuccessSplashScreen() {
    final r = _receipt!;
    final billerId = (r['billerId'] ?? '').toString();
    final billerName = (r['billerName'] ?? '').toString();
    final billerCategory = (r['billerCategory'] ?? '').toString();

    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
          child: Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: RechargColors.line),
            ),
            child: Column(
              children: [
                _buildStage3CardHeader(
                  billerId: billerId,
                  billerName: billerName,
                  billerCategory: billerCategory,
                ),
                const Text(
                  'CONFIRMATION PAGE',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 0.8,
                    color: RechargColors.text,
                  ),
                ),
                const Spacer(),
                Container(
                  width: 112,
                  height: 112,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: Colors.white,
                    border: Border.all(
                      color: const Color(0xFF00AA00),
                      width: 5,
                    ),
                  ),
                  alignment: Alignment.center,
                  child: const Icon(
                    Icons.check_rounded,
                    size: 58,
                    color: Color(0xFF00AA00),
                  ),
                ),
                const SizedBox(height: 28),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 28,
                    vertical: 12,
                  ),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF26727),
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: const Text(
                    'PAYMENT SUCCESSFUL',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.w900,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
                const Spacer(),
              ],
            ),
          ),
        ),
      ),
    );
  }

  /// Screen (e): Bill Payment Successful (Biller logo top-left & B Assured top-right inside card)
  Widget _buildPaymentSuccessScreen() {
    final r = _receipt!;
    final respAmt = int.tryParse(r['respAmount']?.toString() ?? '0') ?? 0;
    final ccfTotal =
        int.tryParse(
          (r['ccfTotalPaise'] ?? r['custConvFee'] ?? '0').toString(),
        ) ??
        0;
    final grandTotal = respAmt + ccfTotal;
    final txnRef = (r['txnRefId'] ?? '').toString();
    final billerId = (r['billerId'] ?? '').toString();
    final billerName = (r['billerName'] ?? '').toString();
    final billerCategory = (r['billerCategory'] ?? '').toString();

    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: RechargColors.line),
                boxShadow: [
                  BoxShadow(
                    color: RechargColors.ink.withValues(alpha: 0.04),
                    blurRadius: 14,
                    offset: const Offset(0, 6),
                  ),
                ],
              ),
              child: Column(
                children: [
                  _buildStage3CardHeader(
                    billerId: billerId,
                    billerName: billerName,
                    billerCategory: billerCategory,
                  ),
                  Container(
                    width: 56,
                    height: 56,
                    decoration: const BoxDecoration(
                      shape: BoxShape.circle,
                      color: RechargColors.success,
                    ),
                    child: const Icon(
                      Icons.check_rounded,
                      color: Colors.white,
                      size: 32,
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Bill Payment Successful',
                    style: TextStyle(
                      color: RechargColors.text,
                      fontSize: 20,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    (r['paidAt'] ?? '').toString(),
                    style: const TextStyle(
                      color: RechargColors.textMute,
                      fontSize: 12,
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(
                    formatPaise(grandTotal),
                    style: const TextStyle(
                      color: RechargColors.success,
                      fontSize: 30,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: RechargColors.successBg,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Text(
                      'STATUS: SUCCESS',
                      style: TextStyle(
                        color: RechargColors.success,
                        fontSize: 10.5,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.6,
                      ),
                    ),
                  ),
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 16),
                    child: Divider(height: 1, color: RechargColors.line),
                  ),
                  _ReceiptRow(
                    'Connection Number',
                    (r['customerNumber'] ?? '—').toString(),
                    mono: true,
                  ),
                  _ReceiptRow('Category', billerCategory),
                  _ReceiptRow('Operator', billerName),
                  _ReceiptRow(
                    'Txn Ref ID',
                    (r['approvalRefNumber'] ?? '—').toString(),
                    mono: true,
                  ),
                  _ReceiptRow(
                    'Mobile Number',
                    (r['registeredMobile'] ?? '—').toString(),
                    mono: true,
                  ),
                  _ReceiptRow(
                    'Bill Number',
                    (r['billNumber'] ?? 'NA').toString(),
                    mono: true,
                  ),
                  _ReceiptRow('B-Connect Txn ID', txnRef, mono: true),
                  _ReceiptRow(
                    'Transaction Time',
                    (r['paidAt'] ?? '—').toString(),
                  ),
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 10),
                    child: Divider(height: 1, color: RechargColors.line),
                  ),
                  _ReceiptRow('Amount', formatPaise(respAmt)),
                  _ReceiptRow(
                    'Customer Convenience Fee',
                    formatPaise(ccfTotal),
                  ),
                  const SizedBox(height: 10),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 12,
                    ),
                    decoration: BoxDecoration(
                      color: RechargColors.bg,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: RechargColors.line),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Total Payment',
                          style: TextStyle(
                            color: RechargColors.text,
                            fontSize: 13.5,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                        Text(
                          formatPaise(grandTotal),
                          style: const TextStyle(
                            color: RechargColors.text,
                            fontSize: 14.5,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: FilledButton.icon(
                style: FilledButton.styleFrom(
                  backgroundColor: RechargColors.ink,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                onPressed: () {
                  setState(() => _flowStep = 'receipt');
                  WidgetsBinding.instance.addPostFrameCallback((_) {
                    if (_receiptScrollCtrl.hasClients) {
                      _receiptScrollCtrl.animateTo(
                        0,
                        duration: const Duration(milliseconds: 350),
                        curve: Curves.easeOutCubic,
                      );
                    }
                  });
                },
                icon: const Icon(Icons.receipt_long_rounded, size: 18),
                label: const Text(
                  'VIEW BILL RECEIPT',
                  style: TextStyle(fontWeight: FontWeight.w800),
                ),
              ),
            ),
            const SizedBox(height: 10),
            _buildDownloadReceiptButton(r),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => _showPaymentSmsDialog(r),
                    icon: const Icon(
                      Icons.sms_rounded,
                      size: 16,
                      color: RechargColors.crimson,
                    ),
                    label: const Text('Payment SMS'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: playBharatConnectMogoSound,
                    icon: const Icon(
                      Icons.volume_up_rounded,
                      size: 16,
                      color: RechargColors.crimson,
                    ),
                    label: const Text('Replay Chime'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDownloadReceiptButton(Map<String, dynamic> r) {
    return SizedBox(
      width: double.infinity,
      child: OutlinedButton.icon(
        onPressed: () => _downloadReceiptPdf(r),
        icon: const Icon(
          Icons.download_rounded,
          size: 18,
          color: RechargColors.crimson,
        ),
        label: const Text('Download Receipt (PDF)'),
      ),
    );
  }

  Future<void> _downloadReceiptPdf(Map<String, dynamic> r) async {
    try {
      final result = await ReceiptPdfService.downloadReceipt(r);
      if (!mounted) return;
      if (result.savedLocation != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Receipt saved to ${result.savedLocation}'),
            action: SnackBarAction(
              label: 'Open',
              onPressed: () {
                ReceiptPdfService.openOrShareReceipt(result, r);
              },
            ),
          ),
        );
      }
    } on MissingPluginException {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'App update required: stop & restart "flutter run" or install the latest APK to enable PDF downloads.',
          ),
        ),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Could not generate receipt PDF: $e'),
        ),
      );
    }
  }

  /// Screen (f): Bill Receipt (Biller logo top-left & B Assured top-right inside receipt card)
  Widget _buildReceiptScreen() {
    final r = _receipt!;
    final respAmt = int.tryParse(r['respAmount']?.toString() ?? '0') ?? 0;
    final ccfTotal =
        int.tryParse(
          (r['ccfTotalPaise'] ?? r['custConvFee'] ?? '0').toString(),
        ) ??
        0;
    final gstPaise = int.tryParse((r['gstPaise'] ?? '0').toString()) ?? 0;
    final baseCcf =
        int.tryParse((r['baseCcfPaise'] ?? '0').toString()) ??
        (ccfTotal - gstPaise).clamp(0, ccfTotal);
    final grandTotal = respAmt + ccfTotal;
    final txnRef = (r['txnRefId'] ?? '').toString();
    final billerId = (r['billerId'] ?? '').toString();
    final billerName = (r['billerName'] ?? '').toString();
    final billerCategory = (r['billerCategory'] ?? '').toString();
    final submittedParams =
        (r['submittedInputParams'] as List?)?.whereType<Map>().toList() ??
        const [];

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          onPressed: () => setState(() => _flowStep = 'success'),
        ),
        title: const Text(
          'Bill Receipt',
          style: TextStyle(
            fontSize: 16.5,
            fontWeight: FontWeight.w800,
            color: RechargColors.text,
          ),
        ),
      ),
      body: ListView(
        key: ValueKey('receipt_$txnRef'),
        controller: _receiptScrollCtrl,
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: RechargColors.line),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildStage3CardHeader(
                  billerId: billerId,
                  billerName: billerName,
                  billerCategory: billerCategory,
                ),
                const Text(
                  'BHARAT CONNECT DIGITAL RECEIPT',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 0.9,
                    color: RechargColors.textMute,
                  ),
                ),
                      const SizedBox(height: 10),
                      _ReceiptRow('B-Connect Txn ID', txnRef, mono: true),
                      _ReceiptRow(
                        'Approval Ref No.',
                        (r['approvalRefNumber'] ?? '—').toString(),
                        mono: true,
                      ),
                      _ReceiptRow('Biller Name', billerName),
                      _ReceiptRow(
                        'Customer Name',
                        (r['respCustomerName'] ?? _payerNameCtrl.text).toString(),
                      ),
                      for (final p in submittedParams)
                        _ReceiptRow(
                          (p['paramName'] ?? 'Customer Number').toString(),
                          (p['paramValue'] ?? '—').toString(),
                          mono: true,
                        ),
                      _ReceiptRow(
                        'Registered Mobile',
                        (r['registeredMobile'] ?? '—').toString(),
                        mono: true,
                      ),
                      _ReceiptRow(
                        'Bill Number',
                        (r['billNumber'] ?? '—').toString(),
                        mono: true,
                      ),
                      _ReceiptRow(
                        'Bill Date',
                        (r['billDate'] ?? '—').toString(),
                        mono: true,
                      ),
                      _ReceiptRow(
                        'Bill Period',
                        (r['billPeriod'] ?? '—').toString(),
                      ),
                      _ReceiptRow(
                        'Bill Due Date',
                        (r['dueDate'] ?? '—').toString(),
                        mono: true,
                      ),
                      _ReceiptRow(
                        'Payment Mode',
                        (r['paymentMode'] ?? '').toString(),
                      ),
                      _ReceiptRow(
                        'Payment Channel',
                        (r['paymentChannel'] ?? 'MOB').toString(),
                        mono: true,
                      ),
                      const Divider(height: 14, color: RechargColors.line),
                      _ReceiptRow('Bill Amount', formatPaise(respAmt)),
                      _ReceiptRow(
                        'Consumer Convenience Fee (CCF)',
                        formatPaise(baseCcf),
                      ),
                      if (gstPaise > 0)
                        _ReceiptRow('GST on CCF', formatPaise(gstPaise)),
                      _ReceiptRow('Total Amount', formatPaise(grandTotal)),
                      _ReceiptRow('Date & Time', (r['paidAt'] ?? '').toString()),
                      _ReceiptRow(
                        'Status',
                        (r['txnStatus'] ?? 'SUCCESS').toString(),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                _buildDownloadReceiptButton(r),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {
                          Clipboard.setData(ClipboardData(text: txnRef));
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('B-Connect Txn ID copied'),
                            ),
                          );
                        },
                        icon: const Icon(Icons.copy_rounded, size: 16),
                        label: const Text('Copy Txn ID'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () => _showPaymentSmsDialog(r),
                        icon: const Icon(Icons.sms_rounded, size: 16),
                        label: const Text('Payment SMS'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: playBharatConnectMogoSound,
                        icon: const Icon(
                          Icons.volume_up_rounded,
                          size: 16,
                          color: RechargColors.crimson,
                        ),
                        label: const Text('Replay Chime'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () => Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => SupportScreen(
                              store: widget.store,
                              initialTxnRefId: txnRef,
                            ),
                          ),
                        ),
                        icon: const Icon(Icons.support_agent_rounded, size: 16),
                        label: const Text('Need Help?'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: FilledButton(
                    style: FilledButton.styleFrom(
                      backgroundColor: RechargColors.crimson,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    onPressed: () {
                      setState(() {
                        _receipt = null;
                        _fetchedBill = null;
                        _flowStep = 'fetch';
                      });
                    },
                  child: const Text(
                    'MAKE ANOTHER PAYMENT',
                    style: TextStyle(fontWeight: FontWeight.w800),
                  ),
                ),
              ),
            ],
          ),
        );
  }
}

class _ReceiptRow extends StatelessWidget {
  const _ReceiptRow(this.label, this.value, {this.mono = false});

  final String label;
  final String value;
  final bool mono;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 12.5,
              color: RechargColors.textMute,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(width: 12),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: RechargColors.text,
                fontFamily: mono ? 'monospace' : null,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
