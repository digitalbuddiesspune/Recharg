import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../data/models/bbps_models.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/formatters.dart';
import '../../core/theme.dart';
import '../../core/widgets/bharat_connect_marks.dart';
import '../../core/widgets/operator_badge.dart';
import '../recharge/recharge_flow_screen.dart';
import '../support/support_screen.dart';

/// Mirrors DadapayApp's `Spends.tsx` (Transaction History):
/// Dark crimson-ink summary card, live BBPS Transaction Tracking sheet,
/// category filter chips, and Today/Yesterday/This Week/Earlier grouped rows.
class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key, required this.store});

  final RechargStore store;

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  String _selectedCat = 'All';

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.store,
      builder: (context, _) {
        final all = widget.store.transactions;
        final categories = <String>{
          'All',
          ...all.map((t) => t.billerCategory),
        }.toList();

        final filtered = _selectedCat == 'All'
            ? all
            : all.where((t) => t.billerCategory == _selectedCat).toList();

        final totalSpent = filtered
            .where((t) => t.txnStatus != 'FAILURE')
            .fold<double>(0, (s, t) => s + t.amountRupees);
        final refunded = filtered
            .where((t) => t.txnStatus == 'REFUNDED')
            .fold<double>(0, (s, t) => s + t.amountRupees);

        const groupOrder = ['Today', 'Yesterday', 'This Week', 'Earlier'];
        final grouped = <String, List<TransactionItem>>{};
        for (final t in filtered) {
          final g = txnGroupLabel(t.createdAt);
          grouped.putIfAbsent(g, () => []).add(t);
        }

        return SafeArea(
          bottom: false,
          child: Column(
            children: [
              Container(
                color: Colors.white,
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 10),
                child: const Row(
                  children: [
                    Text(
                      'Transaction History',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w900,
                        color: RechargColors.text,
                      ),
                    ),
                    Spacer(),
                    // Stage 2: Mandatory original full-color Bharat Connect logo top-right on white
                    BharatConnectLogoMark(height: 30),
                  ],
                ),
              ),

              Expanded(
                child: RefreshIndicator(
                  color: RechargColors.crimson,
                  onRefresh: widget.store.refreshAll,
                  child: ListView(
                    padding: const EdgeInsets.fromLTRB(16, 6, 16, 110),
                    children: [
                      // Summary card (mirrors DadapayApp Spends summary)
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          gradient: RechargGradients.crimsonHero,
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              _selectedCat == 'All'
                                  ? 'BBPS Payments Overview'
                                  : _selectedCat,
                              style: TextStyle(
                                color: Colors.white.withValues(alpha: 0.7),
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        'Total Spent',
                                        style: TextStyle(
                                          color: Colors.white
                                              .withValues(alpha: 0.65),
                                          fontSize: 11.5,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                      const SizedBox(height: 3),
                                      Text(
                                        formatInr(totalSpent, decimals: false),
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 23,
                                          fontWeight: FontWeight.w900,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                Container(
                                  width: 1,
                                  height: 38,
                                  color: Colors.white.withValues(alpha: 0.18),
                                ),
                                const SizedBox(width: 16),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        'Refunded',
                                        style: TextStyle(
                                          color: Colors.white
                                              .withValues(alpha: 0.65),
                                          fontSize: 11.5,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                      const SizedBox(height: 3),
                                      Text(
                                        formatInr(refunded, decimals: false),
                                        style: const TextStyle(
                                          color: Color(0xFF4ADE80),
                                          fontSize: 23,
                                          fontWeight: FontWeight.w900,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 14),
                            Row(
                              children: [
                                Icon(
                                  Icons.receipt_long_rounded,
                                  size: 13,
                                  color: Colors.white.withValues(alpha: 0.7),
                                ),
                                const SizedBox(width: 6),
                                Text(
                                  '${filtered.length} transaction${filtered.length == 1 ? '' : 's'}',
                                  style: TextStyle(
                                    color: Colors.white.withValues(alpha: 0.78),
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                const Spacer(),
                                GestureDetector(
                                  onTap: () => _openTrackSheet(context),
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 11,
                                      vertical: 6,
                                    ),
                                    decoration: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                    child: const Row(
                                      mainAxisSize: MainAxisSize.min,
                                      children: [
                                        Icon(
                                          Icons.search_rounded,
                                          size: 14,
                                          color: RechargColors.crimson,
                                        ),
                                        SizedBox(width: 4),
                                        Text(
                                          'Track Status',
                                          style: TextStyle(
                                            color: RechargColors.text,
                                            fontSize: 11.5,
                                            fontWeight: FontWeight.w800,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),

                      // Filter chips
                      const SizedBox(height: 14),
                      SizedBox(
                        height: 36,
                        child: ListView.separated(
                          scrollDirection: Axis.horizontal,
                          itemCount: categories.length,
                          separatorBuilder: (_, _) => const SizedBox(width: 8),
                          itemBuilder: (context, i) {
                            final cat = categories[i];
                            final on = _selectedCat == cat;
                            return GestureDetector(
                              onTap: () => setState(() => _selectedCat = cat),
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 14,
                                ),
                                alignment: Alignment.center,
                                decoration: BoxDecoration(
                                  color: on
                                      ? RechargColors.crimson
                                      : RechargColors.surface,
                                  borderRadius: BorderRadius.circular(22),
                                  border: Border.all(
                                    color: on
                                        ? RechargColors.crimson
                                        : RechargColors.line,
                                  ),
                                ),
                                child: Text(
                                  cat,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                    color: on
                                        ? Colors.white
                                        : RechargColors.textDim,
                                  ),
                                ),
                              ),
                            );
                          },
                        ),
                      ),

                      const SizedBox(height: 12),

                      if (filtered.isEmpty)
                        Padding(
                          padding: const EdgeInsets.symmetric(vertical: 48),
                          child: Column(
                            children: [
                              const Icon(
                                Icons.receipt_long_outlined,
                                size: 42,
                                color: RechargColors.textMute,
                              ),
                              const SizedBox(height: 10),
                              const Text(
                                'No transactions yet',
                                style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w800,
                                  color: RechargColors.text,
                                ),
                              ),
                              const SizedBox(height: 4),
                              const Text(
                                'Completed BBPS recharges & bill payments will appear here.',
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: 12.5,
                                  color: RechargColors.textMute,
                                ),
                              ),
                            ],
                          ),
                        )
                      else
                        for (final grp in groupOrder)
                          if (grouped.containsKey(grp)) ...[
                            Padding(
                              padding: const EdgeInsets.fromLTRB(2, 10, 2, 8),
                              child: Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    grp,
                                    style: const TextStyle(
                                      fontSize: 14.5,
                                      fontWeight: FontWeight.w800,
                                      color: RechargColors.text,
                                    ),
                                  ),
                                  Text(
                                    '${grouped[grp]!.length} txn${grouped[grp]!.length == 1 ? '' : 's'}',
                                    style: const TextStyle(
                                      fontSize: 11.5,
                                      fontWeight: FontWeight.w600,
                                      color: RechargColors.textMute,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Container(
                              decoration: BoxDecoration(
                                color: RechargColors.surface,
                                borderRadius: BorderRadius.circular(18),
                                border: Border.all(color: RechargColors.line),
                              ),
                              child: Column(
                                children: [
                                  for (var i = 0;
                                      i < grouped[grp]!.length;
                                      i++) ...[
                                    if (i > 0)
                                      const Divider(
                                        height: 1,
                                        indent: 14,
                                        endIndent: 14,
                                      ),
                                    _TxnListItem(
                                      txn: grouped[grp]![i],
                                      onTap: () => _showTxnDetail(
                                        context,
                                        grouped[grp]![i],
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),
                          ],
                    ],
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  void _showTxnDetail(BuildContext context, TransactionItem t) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: RechargColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return Padding(
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 28),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 38,
                  height: 4,
                  decoration: BoxDecoration(
                    color: RechargColors.surface3,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  OperatorBadge(
                    billerId: t.billerId,
                    name: t.billerName,
                    size: 44,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          t.billerName,
                          style: const TextStyle(
                            fontSize: 15.5,
                            fontWeight: FontWeight.w800,
                            color: RechargColors.text,
                          ),
                        ),
                        Text(
                          '${t.billerCategory} · ${formatShortDateTime(t.createdAt)}',
                          style: const TextStyle(
                            fontSize: 12,
                            color: RechargColors.textMute,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Text(
                    formatPaise(t.amountPaise),
                    style: const TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.w900,
                      color: RechargColors.text,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              _DetailLine('Transaction ID', t.txnRefId, mono: true),
              _DetailLine('Status', t.txnStatus),
              _DetailLine('Payment Mode', t.paymentMode),
              if (t.primaryParamValue.isNotEmpty)
                _DetailLine('Account / Mobile', t.primaryParamValue, mono: true),
              if (t.approvalRefNumber.isNotEmpty)
                _DetailLine('Approval Ref', t.approvalRefNumber, mono: true),
              const SizedBox(height: 18),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () {
                        Clipboard.setData(ClipboardData(text: t.txnRefId));
                        Navigator.pop(ctx);
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Transaction ID copied')),
                        );
                      },
                      icon: const Icon(Icons.copy_rounded, size: 15),
                      label: const Text('Copy ID'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () {
                        Navigator.pop(ctx);
                        Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => SupportScreen(
                              store: widget.store,
                              initialTxnRefId: t.txnRefId,
                            ),
                          ),
                        );
                      },
                      icon: const Icon(Icons.support_agent_rounded, size: 15),
                      label: const Text('Help'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: FilledButton(
                      style: FilledButton.styleFrom(
                        backgroundColor: RechargColors.crimson,
                      ),
                      onPressed: () {
                        Navigator.pop(ctx);
                        Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => RechargeFlowScreen(
                              store: widget.store,
                              initialCategory: t.billerCategory,
                              initialBillerId: t.billerId,
                            ),
                          ),
                        );
                      },
                      child: const Text('Repeat'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  void _openTrackSheet(BuildContext context) {
    final inputCtrl = TextEditingController();
    String mode = 'TRANS_REF_ID';
    bool searching = false;
    String? err;
    List<Map<String, dynamic>> results = const [];

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: RechargColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setSheetState) {
            Future<void> runSearch() async {
              final val = inputCtrl.text.trim();
              if (val.isEmpty) return;
              setSheetState(() {
                searching = true;
                err = null;
              });
              final now = DateTime.now();
              final weekAgo = now.subtract(const Duration(days: 7));
              String fmtDate(DateTime d) =>
                  '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

              final res = await widget.store.api.trackTransaction(
                trackingType: mode,
                trackingValue: val,
                fromDate: mode == 'MOBILE_NO' ? fmtDate(weekAgo) : null,
                toDate: mode == 'MOBILE_NO' ? fmtDate(now) : null,
              );

              setSheetState(() {
                searching = false;
                if (!res.ok || res.data?['responseCode'] != '000') {
                  results = const [];
                  err = res.error ?? 'No matching payment found.';
                } else {
                  final raw = (res.data?['txnList'] as List?) ?? const [];
                  results = raw.whereType<Map<String, dynamic>>().toList();
                  if (results.isEmpty) {
                    err = 'No matching payment records found.';
                  }
                }
              });
            }

            return Padding(
              padding: EdgeInsets.fromLTRB(
                20,
                14,
                20,
                MediaQuery.of(ctx).viewInsets.bottom + 24,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Center(
                    child: Container(
                      width: 38,
                      height: 4,
                      decoration: BoxDecoration(
                        color: RechargColors.surface3,
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  const Row(
                    children: [
                      Expanded(
                        child: Text(
                          'Transaction Status Query',
                          style: TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.w900,
                            color: RechargColors.text,
                          ),
                        ),
                      ),
                      BharatConnectLogoMark(height: 26),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: ChoiceChip(
                          label: const Text('Transaction ID'),
                          selected: mode == 'TRANS_REF_ID',
                          onSelected: (_) =>
                              setSheetState(() => mode = 'TRANS_REF_ID'),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: ChoiceChip(
                          label: const Text('Mobile Number'),
                          selected: mode == 'MOBILE_NO',
                          onSelected: (_) =>
                              setSheetState(() => mode = 'MOBILE_NO'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: inputCtrl,
                    decoration: InputDecoration(
                      hintText: mode == 'TRANS_REF_ID'
                          ? 'Enter Transaction Ref ID (e.g. CC01...)'
                          : 'Enter 10-digit Mobile Number',
                    ),
                  ),
                  const SizedBox(height: 12),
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
                      onPressed: searching ? null : runSearch,
                      child: Text(
                        searching ? 'SEARCHING...' : 'CHECK LIVE STATUS',
                        style: const TextStyle(fontWeight: FontWeight.w800),
                      ),
                    ),
                  ),
                  if (err != null) ...[
                    const SizedBox(height: 10),
                    Text(
                      err!,
                      style: const TextStyle(
                        fontSize: 12.5,
                        color: RechargColors.crimson,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                  if (results.isNotEmpty) ...[
                    const SizedBox(height: 12),
                    ...results.take(4).map((r) {
                      final amt =
                          int.tryParse(r['amount']?.toString() ?? '0') ?? 0;
                      return Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: RechargColors.crimsonTint,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: RechargColors.crimsonBorder,
                          ),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    (r['billerName'] ?? r['billerId'] ?? '')
                                        .toString(),
                                    style: const TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                                  Text(
                                    (r['txnReferenceId'] ?? '').toString(),
                                    style: const TextStyle(
                                      fontSize: 11,
                                      fontFamily: 'monospace',
                                      color: RechargColors.textDim,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                Text(
                                  formatPaise(amt),
                                  style: const TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                Text(
                                  (r['txnStatus'] ?? '').toString(),
                                  style: const TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w800,
                                    color: RechargColors.success,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      );
                    }),
                  ],
                ],
              ),
            );
          },
        );
      },
    );
  }
}

class _TxnListItem extends StatelessWidget {
  const _TxnListItem({required this.txn, required this.onTap});

  final TransactionItem txn;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final isFailed = txn.txnStatus == 'FAILURE';
    final isRefunded = txn.txnStatus == 'REFUNDED';

    return InkWell(
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        child: Row(
          children: [
            OperatorBadge(
              billerId: txn.billerId,
              name: txn.billerName,
              size: 42,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    txn.billerName,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: RechargColors.text,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    '${txn.billerCategory} · ${formatShortDateTime(txn.createdAt)}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 11.5,
                      color: RechargColors.textMute,
                    ),
                  ),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  '${isRefunded ? '+' : '-'}${formatPaise(txn.amountPaise)}',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w800,
                    color: isRefunded
                        ? RechargColors.success
                        : isFailed
                        ? RechargColors.textMute
                        : RechargColors.text,
                    decoration: isFailed ? TextDecoration.lineThrough : null,
                  ),
                ),
                const SizedBox(height: 3),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 7,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: isFailed
                        ? RechargColors.dangerBg
                        : isRefunded
                        ? RechargColors.crimsonTint
                        : RechargColors.successBg,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    txn.txnStatus,
                    style: TextStyle(
                      fontSize: 9.5,
                      fontWeight: FontWeight.w800,
                      color: isFailed
                          ? RechargColors.danger
                          : isRefunded
                          ? RechargColors.crimson
                          : RechargColors.success,
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _DetailLine extends StatelessWidget {
  const _DetailLine(this.label, this.value, {this.mono = false});

  final String label;
  final String value;
  final bool mono;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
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
