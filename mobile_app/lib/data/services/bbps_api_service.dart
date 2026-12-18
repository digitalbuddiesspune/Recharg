import 'dart:convert';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:http/http.dart' as http;
import '../models/bbps_models.dart';
import 'http_client_factory.dart';

class ApiResponse<T> {
  const ApiResponse({
    required this.ok,
    required this.statusCode,
    this.data,
    this.raw,
    this.error,
  });

  final bool ok;
  final int statusCode;
  final T? data;
  final Map<String, dynamic>? raw;
  final String? error;
}

class BbpsApiService {
  BbpsApiService({http.Client? client, String? baseUrl})
      : _client = client ?? createPlatformHttpClient(),
        baseUrl = _resolveBaseUrl(baseUrl);

  static const String _fallbackBackendUrl = 'https://data.recharg.co';

  static String _resolveBaseUrl(String? override) {
    if (override != null && override.trim().isNotEmpty) {
      return override.trim().replaceAll(RegExp(r'/+$'), '');
    }
    const dartDefine = String.fromEnvironment('BACKEND_URL');
    final envUrl = dartDefine.isNotEmpty
        ? dartDefine
        : (dotenv.isInitialized ? dotenv.maybeGet('BACKEND_URL') : null);
    final raw = (envUrl != null && envUrl.trim().isNotEmpty)
        ? envUrl.trim()
        : _fallbackBackendUrl;
    final clean = raw.replaceAll(RegExp(r'/+$'), '');
    return clean.endsWith('/api/bbps') ? clean : '$clean/api/bbps';
  }

  final http.Client _client;
  final String baseUrl;

  Future<ApiResponse<Map<String, dynamic>>> _request(
    String path, {
    String method = 'GET',
    Map<String, dynamic>? body,
  }) async {
    final uri = Uri.parse('$baseUrl$path');
    final headers = <String, String>{
      'Content-Type': 'application/json; charset=UTF-8',
      'Accept': 'application/json',
    };

    Object? lastError;

    for (var attempt = 1; attempt <= 2; attempt++) {
      // Attempt 1 uses the primary platform client (Cronet on Android).
      // Attempt 2 falls back to a fresh standard http.Client in case Cronet or
      // a stale socket failed during a Wi-Fi <-> 5G handoff.
      final useFallbackClient = attempt == 2;
      final client = useFallbackClient ? http.Client() : _client;
      try {
        late final http.Response res;
        if (method == 'POST') {
          res = await client
              .post(uri, headers: headers, body: jsonEncode(body ?? const {}))
              .timeout(const Duration(seconds: 25));
        } else {
          res = await client
              .get(uri, headers: headers)
              .timeout(const Duration(seconds: 25));
        }

        Map<String, dynamic> decoded = const {};
        if (res.body.isNotEmpty) {
          final dynamic parsed = jsonDecode(res.body);
          if (parsed is Map<String, dynamic>) {
            decoded = parsed;
          }
        }

        final ok = res.statusCode >= 200 && res.statusCode < 300;
        String? errorMsg;
        if (!ok) {
          errorMsg =
              _extractError(decoded) ?? 'Request failed (${res.statusCode})';
        }

        return ApiResponse<Map<String, dynamic>>(
          ok: ok,
          statusCode: res.statusCode,
          data: decoded,
          raw: decoded,
          error: errorMsg,
        );
      } catch (e) {
        lastError = e;
        if (attempt == 1) {
          await Future<void>.delayed(const Duration(milliseconds: 500));
        }
      } finally {
        if (useFallbackClient) client.close();
      }
    }

    return ApiResponse<Map<String, dynamic>>(
      ok: false,
      statusCode: 0,
      error: _friendlyNetworkError(lastError),
    );
  }

  String _friendlyNetworkError(Object? err) {
    final raw = err?.toString() ?? '';
    final detail = raw.length > 140 ? '${raw.substring(0, 140)}…' : raw;
    if (raw.contains('TimeoutException')) {
      return 'Connection timed out reaching $baseUrl. Please check your internet and tap Retry.';
    }
    if (raw.contains('errno = 101') ||
        raw.contains('Network is unreachable') ||
        raw.contains('Failed host lookup')) {
      return 'Network unreachable for $baseUrl ($detail). Please check Wi-Fi / Mobile Data and tap Retry.';
    }
    return 'Unable to connect to Recharg servers ($detail). Please check your connection and tap Retry.';
  }

  String? _extractError(Map<String, dynamic> json) {
    final errInfo = json['errorInfo'];
    if (errInfo is List && errInfo.isNotEmpty && errInfo.first is Map) {
      return (errInfo.first['errorMessage'] ?? '').toString();
    }
    if (json['error'] != null) return json['error'].toString();
    if (json['message'] != null) return json['message'].toString();
    return null;
  }

  Future<ApiResponse<MetaInfo>> getMeta() async {
    final res = await _request('/meta');
    if (!res.ok || res.data == null) {
      return ApiResponse(
        ok: false,
        statusCode: res.statusCode,
        error: res.error,
      );
    }
    return ApiResponse(
      ok: true,
      statusCode: res.statusCode,
      data: MetaInfo.fromJson(res.data!),
      raw: res.data,
    );
  }

  Future<ApiResponse<List<Biller>>> listBillers({String? category}) async {
    final q = category != null && category.isNotEmpty
        ? '?category=${Uri.encodeQueryComponent(category)}'
        : '';
    final res = await _request('/billers$q');
    if (!res.ok || res.data == null) {
      return ApiResponse(
        ok: false,
        statusCode: res.statusCode,
        error: res.error,
      );
    }
    final list = ((res.data!['billers'] as List?) ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(Biller.fromJson)
        .toList();
    return ApiResponse(
      ok: true,
      statusCode: res.statusCode,
      data: list,
      raw: res.data,
    );
  }

  Future<ApiResponse<List<PlanItem>>> listPlans({
    String status = 'ACTIVE',
  }) async {
    final res = await _request('/plans?status=${Uri.encodeQueryComponent(status)}');
    if (!res.ok || res.data == null) {
      return ApiResponse(
        ok: false,
        statusCode: res.statusCode,
        error: res.error,
      );
    }
    final list = ((res.data!['plans'] as List?) ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(PlanItem.fromJson)
        .toList();
    return ApiResponse(
      ok: true,
      statusCode: res.statusCode,
      data: list,
      raw: res.data,
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> pullPlans(
    List<String> billerIds,
  ) {
    return _request(
      '/plans/pull',
      method: 'POST',
      body: {'billerIds': billerIds},
    );
  }

  Future<ApiResponse<OperatorLookupResult>> lookupOperator(
    String mobile,
  ) async {
    final res = await _request(
      '/operator-lookup',
      method: 'POST',
      body: {'mobile': mobile},
    );
    if (!res.ok || res.data == null) {
      return ApiResponse(
        ok: false,
        statusCode: res.statusCode,
        error: res.error,
      );
    }
    return ApiResponse(
      ok: true,
      statusCode: res.statusCode,
      data: OperatorLookupResult.fromJson(res.data!),
      raw: res.data,
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> fetchBill(
    Map<String, dynamic> payload,
  ) {
    return _request('/bill-fetch', method: 'POST', body: payload);
  }

  Future<ApiResponse<Map<String, dynamic>>> validateAccount(
    Map<String, dynamic> payload,
  ) {
    return _request('/bill-validate', method: 'POST', body: payload);
  }

  Future<ApiResponse<Map<String, dynamic>>> calculateCCF1({
    required int amountInPaise,
    required double flatFee,
    required double percentFee,
  }) {
    return _request(
      '/ccf1/calculate',
      method: 'POST',
      body: {
        'amountInPaise': amountInPaise,
        'flatFee': flatFee,
        'percentFee': percentFee,
      },
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> payBill(
    Map<String, dynamic> payload,
  ) {
    return _request('/bill-pay', method: 'POST', body: payload);
  }

  Future<ApiResponse<List<TransactionItem>>> listTransactions({
    int limit = 50,
  }) async {
    final res = await _request('/transactions?limit=$limit');
    if (!res.ok || res.data == null) {
      return ApiResponse(
        ok: false,
        statusCode: res.statusCode,
        error: res.error,
      );
    }
    final list = ((res.data!['transactions'] as List?) ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(TransactionItem.fromJson)
        .toList();
    return ApiResponse(
      ok: true,
      statusCode: res.statusCode,
      data: list,
      raw: res.data,
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> sendTxnSearchOtp(String mobile) {
    return _request(
      '/transaction-status/send-otp',
      method: 'POST',
      body: {'mobile': mobile},
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> verifyTxnSearchOtp({
    required String mobile,
    required String otp,
  }) {
    return _request(
      '/transaction-status/verify-otp',
      method: 'POST',
      body: {'mobile': mobile, 'otp': otp},
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> trackTransaction({
    required String trackingType,
    required String trackingValue,
    String? fromDate,
    String? toDate,
  }) {
    return _request(
      '/transaction-status',
      method: 'POST',
      body: {
        'trackingType': trackingType,
        'trackingValue': trackingValue,
        'fromDate': ?fromDate,
        'toDate': ?toDate,
      },
    );
  }

  Future<ApiResponse<WalletLedger>> enquireWallet({
    required String fromDate,
    required String toDate,
    String transType = '',
  }) async {
    final res = await _request(
      '/deposit-enquiry',
      method: 'POST',
      body: {
        'fromDate': fromDate,
        'toDate': toDate,
        'transType': transType,
      },
    );
    if (!res.ok || res.data == null) {
      return ApiResponse(
        ok: false,
        statusCode: res.statusCode,
        error: res.error,
      );
    }
    return ApiResponse(
      ok: true,
      statusCode: res.statusCode,
      data: WalletLedger.fromJson(res.data!),
      raw: res.data,
    );
  }

  Future<ApiResponse<List<RefundUpdate>>> listRefundUpdates() async {
    final res = await _request('/push-notifications');
    if (!res.ok || res.data == null) {
      return ApiResponse(
        ok: false,
        statusCode: res.statusCode,
        error: res.error,
      );
    }
    final list = ((res.data!['notifications'] as List?) ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(RefundUpdate.fromJson)
        .toList();
    return ApiResponse(
      ok: true,
      statusCode: res.statusCode,
      data: list,
      raw: res.data,
    );
  }

  Future<ApiResponse<List<ComplaintItem>>> listComplaints() async {
    final res = await _request('/complaints');
    if (!res.ok || res.data == null) {
      return ApiResponse(
        ok: false,
        statusCode: res.statusCode,
        error: res.error,
      );
    }
    final list = ((res.data!['complaints'] as List?) ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(ComplaintItem.fromJson)
        .toList();
    return ApiResponse(
      ok: true,
      statusCode: res.statusCode,
      data: list,
      raw: res.data,
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> registerComplaint({
    String complaintType = 'Transaction',
    String? txnRefId,
    String? mobileNo,
    String? fromDate,
    String? toDate,
    required String complaintDisposition,
    required String complaintDesc,
  }) {
    return _request(
      '/complaints/register',
      method: 'POST',
      body: {
        'complaintType': complaintType,
        if (txnRefId != null && txnRefId.trim().isNotEmpty)
          'txnRefId': txnRefId.trim(),
        if (mobileNo != null && mobileNo.trim().isNotEmpty)
          'mobileNo': mobileNo.trim(),
        if (fromDate != null && fromDate.trim().isNotEmpty)
          'fromDate': fromDate.trim(),
        if (toDate != null && toDate.trim().isNotEmpty)
          'toDate': toDate.trim(),
        'complaintDisposition': complaintDisposition,
        'complaintDesc': complaintDesc,
      },
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> trackComplaint(
    String complaintId, {
    String complaintType = 'Transaction',
  }) {
    return _request(
      '/complaints/track',
      method: 'POST',
      body: {
        'complaintType': complaintType,
        'complaintId': complaintId,
      },
    );
  }
}
