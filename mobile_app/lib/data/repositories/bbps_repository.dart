import 'package:flutter/foundation.dart';
import '../models/bbps_models.dart';
import '../services/bbps_api_service.dart';

class RechargStore extends ChangeNotifier {
  RechargStore({BbpsApiService? api}) : api = api ?? BbpsApiService();

  final BbpsApiService api;

  bool isLoading = false;
  bool hydrated = false;
  String? errorMessage;

  MetaInfo? meta;
  List<Biller> billers = const [];
  List<PlanItem> plans = const [];
  List<TransactionItem> transactions = const [];
  WalletLedger? ledger;
  List<RefundUpdate> refunds = const [];
  List<ComplaintItem> complaints = const [];

  double get currentBalance =>
      ledger?.currentBalance ?? meta?.currentBalance ?? 0.0;

  Future<void> refreshAll() async {
    isLoading = true;
    errorMessage = null;
    notifyListeners();

    final now = DateTime.now();
    final monthAgo = now.subtract(const Duration(days: 30));
    final toDate = _isoDate(now);
    final fromDate = _isoDate(monthAgo);

    final results = await Future.wait([
      api.getMeta(),
      api.listBillers(),
      api.listPlans(),
      api.listTransactions(limit: 50),
      api.enquireWallet(fromDate: fromDate, toDate: toDate),
      api.listRefundUpdates(),
      api.listComplaints(),
    ]);

    final metaRes = results[0] as ApiResponse<MetaInfo>;
    final billersRes = results[1] as ApiResponse<List<Biller>>;
    final plansRes = results[2] as ApiResponse<List<PlanItem>>;
    final txnsRes = results[3] as ApiResponse<List<TransactionItem>>;
    final ledgerRes = results[4] as ApiResponse<WalletLedger>;
    final refundsRes = results[5] as ApiResponse<List<RefundUpdate>>;
    final complaintsRes = results[6] as ApiResponse<List<ComplaintItem>>;

    if (metaRes.ok && metaRes.data != null) meta = metaRes.data;
    if (billersRes.ok && billersRes.data != null) billers = billersRes.data!;
    if (plansRes.ok && plansRes.data != null) plans = plansRes.data!;
    if (txnsRes.ok && txnsRes.data != null) transactions = txnsRes.data!;
    if (ledgerRes.ok && ledgerRes.data != null) ledger = ledgerRes.data;
    if (refundsRes.ok && refundsRes.data != null) refunds = refundsRes.data!;
    if (complaintsRes.ok && complaintsRes.data != null) {
      complaints = complaintsRes.data!;
    }

    if (!metaRes.ok && !billersRes.ok) {
      errorMessage =
          metaRes.error ?? billersRes.error ?? 'Could not reach data.recharg.co';
    }

    hydrated = true;
    isLoading = false;
    notifyListeners();
  }

  Future<void> refreshLedger({
    required String fromDate,
    required String toDate,
    String transType = '',
  }) async {
    final res = await api.enquireWallet(
      fromDate: fromDate,
      toDate: toDate,
      transType: transType,
    );
    if (res.ok && res.data != null) {
      ledger = res.data;
      notifyListeners();
    }
  }

  Future<void> refreshComplaints() async {
    final res = await api.listComplaints();
    if (res.ok && res.data != null) {
      complaints = res.data!;
      notifyListeners();
    }
  }

  Future<void> refreshPlans() async {
    final res = await api.listPlans();
    if (res.ok && res.data != null) {
      plans = res.data!;
      notifyListeners();
    }
  }

  List<Biller> billersForCategory(String category) {
    return billers.where((b) => b.billerCategory == category).toList();
  }

  List<PlanItem> plansForBiller(String billerId) {
    return plans
        .where((p) => p.billerId == billerId && p.status == 'ACTIVE')
        .toList();
  }

  static String _isoDate(DateTime dt) {
    final y = dt.year.toString().padLeft(4, '0');
    final m = dt.month.toString().padLeft(2, '0');
    final d = dt.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }
}
