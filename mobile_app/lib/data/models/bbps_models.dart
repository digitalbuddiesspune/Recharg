class BillerInputParam {
  const BillerInputParam({
    required this.paramName,
    required this.dataType,
    required this.isOptional,
    required this.minLength,
    required this.maxLength,
    this.values,
  });

  final String paramName;
  final String dataType;
  final bool isOptional;
  final int minLength;
  final int maxLength;
  final String? values;

  List<String> get options {
    if (values == null || values!.trim().isEmpty) return const [];
    return values!
        .split(',')
        .map((e) => e.trim())
        .where((e) => e.isNotEmpty)
        .toList();
  }

  factory BillerInputParam.fromJson(Map<String, dynamic> json) {
    return BillerInputParam(
      paramName: (json['paramName'] ?? '').toString(),
      dataType: (json['dataType'] ?? 'ALPHANUMERIC').toString(),
      isOptional: json['isOptional'] == true,
      minLength: _toInt(json['minLength']),
      maxLength: _toInt(json['maxLength']),
      values: json['values']?.toString(),
    );
  }
}

class InterchangeFee {
  const InterchangeFee({
    required this.feeCode,
    required this.flatFee,
    required this.percentFee,
  });

  final String feeCode;
  final double flatFee;
  final double percentFee;

  factory InterchangeFee.fromJson(Map<String, dynamic> json) {
    return InterchangeFee(
      feeCode: (json['feeCode'] ?? '').toString(),
      flatFee: _toDouble(json['flatFee']),
      percentFee: _toDouble(json['percentFee']),
    );
  }
}

class Biller {
  const Biller({
    required this.billerId,
    required this.billerName,
    required this.billerAliasName,
    required this.billerCategory,
    required this.billerCoverage,
    required this.billerDescription,
    required this.billerFetchRequirement,
    required this.billerSupportBillValidation,
    required this.billerPaymentExactness,
    required this.planMdmRequirement,
    required this.inputParams,
    required this.paymentModes,
    this.interchangeFeeCCF1,
  });

  final String billerId;
  final String billerName;
  final String billerAliasName;
  final String billerCategory;
  final String billerCoverage;
  final String billerDescription;
  final String billerFetchRequirement;
  final String billerSupportBillValidation;
  final String billerPaymentExactness;
  final String planMdmRequirement;
  final List<BillerInputParam> inputParams;
  final List<String> paymentModes;
  final InterchangeFee? interchangeFeeCCF1;

  String get displayName =>
      billerAliasName.isNotEmpty ? billerAliasName : billerName;

  bool get isFetchMandatory => billerFetchRequirement == 'MANDATORY';
  bool get supportsFetch => billerFetchRequirement != 'NOT_SUPPORTED';
  bool get supportsValidation => billerSupportBillValidation != 'NOT_SUPPORTED';
  bool get isCreditCard => billerCategory == 'Credit Card';

  factory Biller.fromJson(Map<String, dynamic> json) {
    final rawParams = (json['billerInputParams'] as List?) ?? const [];
    final rawModes = (json['billerPaymentModes'] as List?) ?? const [];
    final feeRaw = json['interchangeFeeCCF1'];

    return Biller(
      billerId: (json['billerId'] ?? '').toString(),
      billerName: (json['billerName'] ?? '').toString(),
      billerAliasName: (json['billerAliasName'] ?? '').toString(),
      billerCategory: (json['billerCategory'] ?? '').toString(),
      billerCoverage: (json['billerCoverage'] ?? 'IND').toString(),
      billerDescription: (json['billerDescription'] ?? '').toString(),
      billerFetchRequirement:
          (json['billerFetchRequiremet'] ?? 'NOT_SUPPORTED').toString(),
      billerSupportBillValidation:
          (json['billerSupportBillValidation'] ?? 'NOT_SUPPORTED').toString(),
      billerPaymentExactness:
          (json['billerPaymentExactness'] ?? 'Exact').toString(),
      planMdmRequirement:
          (json['planMdmRequirement'] ?? 'NOT_SUPPORTED').toString(),
      inputParams: rawParams
          .whereType<Map<String, dynamic>>()
          .map(BillerInputParam.fromJson)
          .toList(),
      paymentModes: rawModes
          .map((m) => m is Map ? (m['name'] ?? '').toString() : m.toString())
          .where((m) => m.isNotEmpty)
          .toList(),
      interchangeFeeCCF1: feeRaw is Map<String, dynamic>
          ? InterchangeFee.fromJson(feeRaw)
          : null,
    );
  }
}

class PlanItem {
  const PlanItem({
    required this.planId,
    required this.billerId,
    required this.categoryType,
    required this.categorySubType,
    required this.amountInRupees,
    required this.planDesc,
    required this.status,
    required this.addnlInfo,
  });

  final String planId;
  final String billerId;
  final String categoryType;
  final String categorySubType;
  final double amountInRupees;
  final String planDesc;
  final String status;
  final Map<String, String> addnlInfo;

  String get dataSummary =>
      addnlInfo['data'] ??
      addnlInfo['channels'] ??
      addnlInfo['package name'] ??
      categoryType;

  String get validitySummary =>
      addnlInfo['validity'] ??
      addnlInfo['plan duration'] ??
      addnlInfo['package duration'] ??
      categorySubType;

  bool get has5G => planDesc.toLowerCase().contains('5g');

  bool get isUnlimited =>
      planDesc.toLowerCase().contains('unlimited') ||
      categoryType.toLowerCase().contains('unlimited');

  factory PlanItem.fromJson(Map<String, dynamic> json) {
    final rawInfo = (json['planAddnlInfo'] as List?) ?? const [];
    final infoMap = <String, String>{};
    for (final item in rawInfo) {
      if (item is Map) {
        final key = (item['paramName'] ?? '').toString().toLowerCase().trim();
        final val = (item['paramValue'] ?? '').toString().trim();
        if (key.isNotEmpty) infoMap[key] = val;
      }
    }
    return PlanItem(
      planId: (json['planId'] ?? '').toString(),
      billerId: (json['billerId'] ?? '').toString(),
      categoryType: (json['categoryType'] ?? 'Standard').toString(),
      categorySubType: (json['categorySubType'] ?? '').toString(),
      amountInRupees: _toDouble(json['amountInRupees']),
      planDesc: (json['planDesc'] ?? '').toString(),
      status: (json['status'] ?? 'ACTIVE').toString(),
      addnlInfo: infoMap,
    );
  }
}

class TransactionItem {
  const TransactionItem({
    required this.id,
    required this.txnRefId,
    required this.billerId,
    required this.billerName,
    required this.billerCategory,
    required this.amountPaise,
    required this.txnStatus,
    required this.paymentMode,
    required this.customerMobile,
    required this.primaryParamValue,
    required this.approvalRefNumber,
    required this.createdAt,
  });

  final String id;
  final String txnRefId;
  final String billerId;
  final String billerName;
  final String billerCategory;
  final int amountPaise;
  final String txnStatus;
  final String paymentMode;
  final String customerMobile;
  final String primaryParamValue;
  final String approvalRefNumber;
  final DateTime createdAt;

  double get amountRupees => amountPaise / 100.0;

  factory TransactionItem.fromJson(Map<String, dynamic> json) {
    final amountInfo = json['amountInfo'] is Map
        ? json['amountInfo'] as Map
        : const {};
    final paymentMethod = json['paymentMethod'] is Map
        ? json['paymentMethod'] as Map
        : const {};
    final customerInfo = json['customerInfo'] is Map
        ? json['customerInfo'] as Map
        : const {};
    final inputParams = (json['inputParams'] as List?) ?? const [];
    String firstParam = '';
    if (inputParams.isNotEmpty && inputParams.first is Map) {
      firstParam = (inputParams.first['paramValue'] ?? '').toString();
    }

    return TransactionItem(
      id: (json['_id'] ?? json['txnRefId'] ?? '').toString(),
      txnRefId: (json['txnRefId'] ?? json['txnReferenceId'] ?? '').toString(),
      billerId: (json['billerId'] ?? '').toString(),
      billerName: (json['billerName'] ?? json['billerId'] ?? '').toString(),
      billerCategory: (json['billerCategory'] ?? 'Mobile Prepaid').toString(),
      amountPaise: _toInt(amountInfo['amount'] ?? json['amount']),
      txnStatus: (json['txnStatus'] ?? 'SUCCESS').toString(),
      paymentMode: (paymentMethod['paymentMode'] ?? 'UPI').toString(),
      customerMobile:
          (customerInfo['customerMobile'] ?? json['mobile'] ?? '').toString(),
      primaryParamValue: firstParam,
      approvalRefNumber: (json['approvalRefNumber'] ?? '').toString(),
      createdAt:
          DateTime.tryParse((json['createdAt'] ?? '').toString()) ??
          DateTime.now(),
    );
  }
}

class LedgerEntry {
  const LedgerEntry({
    required this.transactionId,
    required this.transType,
    required this.amount,
    required this.remarks,
    required this.datetime,
  });

  final String transactionId;
  final String transType;
  final double amount;
  final String remarks;
  final String datetime;

  bool get isCredit => transType.toUpperCase() == 'CR';

  factory LedgerEntry.fromJson(Map<String, dynamic> json) {
    return LedgerEntry(
      transactionId: (json['transactionId'] ?? '').toString(),
      transType: (json['transType'] ?? 'DR').toString(),
      amount: _toDouble(json['amount']),
      remarks: (json['remarks'] ?? '').toString(),
      datetime: (json['datetime'] ?? '').toString(),
    );
  }
}

class WalletLedger {
  const WalletLedger({
    required this.currentBalance,
    required this.currency,
    required this.transactions,
  });

  final double currentBalance;
  final String currency;
  final List<LedgerEntry> transactions;

  factory WalletLedger.fromJson(Map<String, dynamic> json) {
    final raw = (json['transaction'] as List?) ?? const [];
    return WalletLedger(
      currentBalance: _toDouble(json['currentBalance']),
      currency: (json['currency'] ?? 'INR').toString(),
      transactions: raw
          .whereType<Map<String, dynamic>>()
          .map(LedgerEntry.fromJson)
          .toList(),
    );
  }
}

class RefundUpdate {
  const RefundUpdate({
    required this.id,
    required this.txnRefId,
    required this.eventType,
    required this.responseReason,
    required this.respAmountPaise,
    required this.createdAt,
  });

  final String id;
  final String txnRefId;
  final String eventType;
  final String responseReason;
  final int respAmountPaise;
  final DateTime createdAt;

  factory RefundUpdate.fromJson(Map<String, dynamic> json) {
    return RefundUpdate(
      id: (json['_id'] ?? '').toString(),
      txnRefId: (json['txnRefId'] ?? '').toString(),
      eventType: (json['eventType'] ?? '').toString(),
      responseReason: (json['responseReason'] ?? 'Updated').toString(),
      respAmountPaise: _toInt(json['respAmount']),
      createdAt:
          DateTime.tryParse((json['createdAt'] ?? '').toString()) ??
          DateTime.now(),
    );
  }
}

class ComplaintItem {
  const ComplaintItem({
    required this.complaintId,
    required this.txnRefId,
    required this.complaintDisposition,
    required this.complaintStatus,
    required this.complaintRemarks,
  });

  final String complaintId;
  final String txnRefId;
  final String complaintDisposition;
  final String complaintStatus;
  final String complaintRemarks;

  factory ComplaintItem.fromJson(Map<String, dynamic> json) {
    return ComplaintItem(
      complaintId: (json['complaintId'] ?? '').toString(),
      txnRefId: (json['txnRefId'] ?? '').toString(),
      complaintDisposition: (json['complaintDisposition'] ?? '').toString(),
      complaintStatus: (json['complaintStatus'] ?? 'ASSIGNED').toString(),
      complaintRemarks: (json['complaintRemarks'] ?? '').toString(),
    );
  }
}

class OperatorLookupResult {
  const OperatorLookupResult({
    required this.found,
    required this.billerId,
    required this.operatorName,
    required this.operatorFullName,
    required this.circle,
    required this.circleFullName,
  });

  final bool found;
  final String billerId;
  final String operatorName;
  final String operatorFullName;
  final String circle;
  final String circleFullName;

  factory OperatorLookupResult.fromJson(Map<String, dynamic> json) {
    return OperatorLookupResult(
      found: json['found'] == true,
      billerId: (json['billerId'] ?? '').toString(),
      operatorName: (json['operator'] ?? '').toString(),
      operatorFullName:
          (json['operatorFullName'] ?? json['operator'] ?? '').toString(),
      circle: (json['circle'] ?? '').toString(),
      circleFullName:
          (json['circleFullName'] ?? json['circle'] ?? '').toString(),
    );
  }
}

class MetaInfo {
  const MetaInfo({
    required this.specVersion,
    required this.mode,
    required this.currentBalance,
    required this.billerCount,
    required this.txnCount,
    required this.complaintCount,
    required this.planCount,
    required this.pushCount,
    required this.dispositions,
  });

  final String specVersion;
  final String mode;
  final double currentBalance;
  final int billerCount;
  final int txnCount;
  final int complaintCount;
  final int planCount;
  final int pushCount;
  final List<String> dispositions;

  factory MetaInfo.fromJson(Map<String, dynamic> json) {
    final stats = json['stats'] is Map ? json['stats'] as Map : const {};
    final rawDisp = (json['complaintDispositions'] as List?) ?? const [];
    final disp = rawDisp
        .map((d) => d is Map ? (d['name'] ?? '').toString() : d.toString())
        .where((s) => s.isNotEmpty)
        .toList();

    return MetaInfo(
      specVersion: (json['specVersion'] ?? '2.8.7').toString(),
      mode: (json['mode'] ?? 'sandbox').toString(),
      currentBalance: _toDouble(stats['currentBalance']),
      billerCount: _toInt(stats['billerCount']),
      txnCount: _toInt(stats['txnCount']),
      complaintCount: _toInt(stats['complaintCount']),
      planCount: _toInt(stats['planCount']),
      pushCount: _toInt(stats['pushCount']),
      dispositions: disp.isNotEmpty
          ? disp
          : const [
              'Transaction Successful, Amount Debited but services not received',
              'Transaction Successful, Amount Debited but Service Disconnected or Service Stopped',
              'Transaction Successful, Amount Debited but Late Payment Surcharge Charges add in next bill',
              'Erroneously paid in wrong account',
              'Duplicate Payment',
              'Erroneously paid the wrong amount',
              'Payment information not received from Biller or Delay in receiving payment information from the Biller',
              'Bill Paid but Amount not adjusted or still showing due amount',
            ],
    );
  }
}

int _toInt(Object? value) {
  if (value is int) return value;
  if (value is num) return value.toInt();
  return int.tryParse(value?.toString() ?? '') ?? 0;
}

double _toDouble(Object? value) {
  if (value is double) return value;
  if (value is num) return value.toDouble();
  return double.tryParse(value?.toString() ?? '') ?? 0.0;
}
