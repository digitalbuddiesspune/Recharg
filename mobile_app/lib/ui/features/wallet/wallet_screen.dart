import 'package:flutter/material.dart';
import '../../../data/models/bbps_models.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/formatters.dart';
import '../../core/theme.dart';

/// Mirrors DadapayApp's `Wallet.tsx` in Recharg's crimson-and-black palette,
/// powered by live `/api/bbps/deposit-enquiry` and `/api/bbps/push-notifications`.
class WalletScreen extends StatefulWidget {
  const WalletScreen({
    super.key,
    required this.store,
    required this.onGoHistory,
  });

  final RechargStore store;
  final VoidCallback onGoHistory;

  @override
  State<WalletScreen> createState() => _WalletScreenState();
}

class _WalletScreenState extends State<WalletScreen> {
  String _filterType = '';

  Future<void> _applyFilter(String type) async {
    setState(() => _filterType = type);
    final now = DateTime.now();
    final monthAgo = now.subtract(const Duration(days: 30));
    String iso(DateTime d) =>
        '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

    await widget.store.refreshLedger(
      fromDate: iso(monthAgo),
      toDate: iso(now),
      transType: type,
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.store,
      builder: (context, _) {
        final ledger = widget.store.ledger;
        final entries = ledger?.transactions ?? const <LedgerEntry>[];
        final refunds = widget.store.refunds;

        return SafeArea(
          bottom: false,
          child: Column(
            children: [
              const Padding(
                padding: EdgeInsets.fromLTRB(16, 12, 16, 8),
                child: Row(
                  children: [
                    Text(
                      'Recharg Wallet',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w900,
                        color: RechargColors.text,
                      ),
                    ),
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
                      // Hero Balance Card (mirrors DadapayApp Wallet hero)
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          gradient: RechargGradients.crimsonHero,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: [
                            BoxShadow(
                              color:
                                  RechargColors.crimson.withValues(alpha: 0.25),
                              blurRadius: 18,
                              offset: const Offset(0, 10),
                            ),
                          ],
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Available balance',
                              style: TextStyle(
                                color: Colors.white.withValues(alpha: 0.72),
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              formatInr(widget.store.currentBalance),
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 28,
                                fontWeight: FontWeight.w900,
                                letterSpacing: -0.4,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              '${ledger?.currency ?? 'INR'} · ${entries.length} ledger entries · ${refunds.length} refund alerts',
                              style: TextStyle(
                                color: Colors.white.withValues(alpha: 0.72),
                                fontSize: 12,
                              ),
                            ),
                            const SizedBox(height: 16),
                            Row(
                              children: [
                                GestureDetector(
                                  onTap: () => widget.store.refreshAll(),
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 14,
                                      vertical: 9,
                                    ),
                                    decoration: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: const Row(
                                      children: [
                                        Icon(
                                          Icons.refresh_rounded,
                                          size: 16,
                                          color: RechargColors.text,
                                        ),
                                        SizedBox(width: 6),
                                        Text(
                                          'Sync Passbook',
                                          style: TextStyle(
                                            color: RechargColors.text,
                                            fontSize: 12.5,
                                            fontWeight: FontWeight.w800,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 10),
                                GestureDetector(
                                  onTap: widget.onGoHistory,
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 14,
                                      vertical: 9,
                                    ),
                                    decoration: BoxDecoration(
                                      color:
                                          Colors.white.withValues(alpha: 0.14),
                                      borderRadius: BorderRadius.circular(12),
                                      border: Border.all(
                                        color: Colors.white
                                            .withValues(alpha: 0.18),
                                      ),
                                    ),
                                    child: const Row(
                                      children: [
                                        Icon(
                                          Icons.receipt_long_rounded,
                                          size: 15,
                                          color: Colors.white,
                                        ),
                                        SizedBox(width: 6),
                                        Text(
                                          'History',
                                          style: TextStyle(
                                            color: Colors.white,
                                            fontSize: 12.5,
                                            fontWeight: FontWeight.w700,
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

                      // Filter pills
                      const SizedBox(height: 18),
                      Row(
                        children: [
                          _FilterChip(
                            label: 'All Activity',
                            selected: _filterType == '',
                            onTap: () => _applyFilter(''),
                          ),
                          const SizedBox(width: 8),
                          _FilterChip(
                            label: 'Debits',
                            selected: _filterType == 'DR',
                            onTap: () => _applyFilter('DR'),
                          ),
                          const SizedBox(width: 8),
                          _FilterChip(
                            label: 'Credits & Refunds',
                            selected: _filterType == 'CR',
                            onTap: () => _applyFilter('CR'),
                          ),
                        ],
                      ),

                      // Passbook Statement
                      const SizedBox(height: 16),
                      const Text(
                        'Passbook Statement',
                        style: TextStyle(
                          fontSize: 15.5,
                          fontWeight: FontWeight.w800,
                          color: RechargColors.text,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Container(
                        decoration: BoxDecoration(
                          color: RechargColors.surface,
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: RechargColors.line),
                        ),
                        child: entries.isEmpty
                            ? const Padding(
                                padding: EdgeInsets.all(20),
                                child: Text(
                                  'No passbook entries in the last 30 days.',
                                  style: TextStyle(
                                    fontSize: 13,
                                    color: RechargColors.textMute,
                                  ),
                                ),
                              )
                            : Column(
                                children: [
                                  for (var i = 0; i < entries.length; i++) ...[
                                    if (i > 0)
                                      const Divider(
                                        height: 1,
                                        indent: 14,
                                        endIndent: 14,
                                      ),
                                    _LedgerRow(entry: entries[i]),
                                  ],
                                ],
                              ),
                      ),

                      // Refund & Push Updates
                      const SizedBox(height: 20),
                      const Row(
                        children: [
                          Icon(
                            Icons.notifications_active_rounded,
                            size: 18,
                            color: RechargColors.crimson,
                          ),
                          SizedBox(width: 7),
                          Text(
                            'Refund & Status Alerts',
                            style: TextStyle(
                              fontSize: 15.5,
                              fontWeight: FontWeight.w800,
                              color: RechargColors.text,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Container(
                        decoration: BoxDecoration(
                          color: RechargColors.surface,
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: RechargColors.line),
                        ),
                        child: refunds.isEmpty
                            ? const Padding(
                                padding: EdgeInsets.all(18),
                                child: Text(
                                  'Automatic BBPS refund and delayed confirmation alerts appear here.',
                                  style: TextStyle(
                                    fontSize: 12.5,
                                    color: RechargColors.textMute,
                                  ),
                                ),
                              )
                            : Column(
                                children: [
                                  for (var i = 0; i < refunds.length; i++) ...[
                                    if (i > 0)
                                      const Divider(
                                        height: 1,
                                        indent: 14,
                                        endIndent: 14,
                                      ),
                                    Padding(
                                      padding: const EdgeInsets.all(14),
                                      child: Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.spaceBetween,
                                        children: [
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  refunds[i].eventType ==
                                                          'REFUND'
                                                      ? 'Refund Processed'
                                                      : refunds[i]
                                                          .responseReason,
                                                  style: const TextStyle(
                                                    fontSize: 13.5,
                                                    fontWeight: FontWeight.w700,
                                                    color: RechargColors.text,
                                                  ),
                                                ),
                                                const SizedBox(height: 2),
                                                Text(
                                                  refunds[i].txnRefId,
                                                  style: const TextStyle(
                                                    fontSize: 11.5,
                                                    fontFamily: 'monospace',
                                                    color:
                                                        RechargColors.textMute,
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),
                                          Text(
                                            formatPaise(
                                              refunds[i].respAmountPaise,
                                            ),
                                            style: const TextStyle(
                                              fontSize: 14,
                                              fontWeight: FontWeight.w800,
                                              color: RechargColors.success,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                      ),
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
}

class _FilterChip extends StatelessWidget {
  const _FilterChip({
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
        padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 8),
        decoration: BoxDecoration(
          color: selected ? RechargColors.ink : RechargColors.surface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: selected ? RechargColors.ink : RechargColors.line,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w700,
            color: selected ? Colors.white : RechargColors.textDim,
          ),
        ),
      ),
    );
  }
}

class _LedgerRow extends StatelessWidget {
  const _LedgerRow({required this.entry});

  final LedgerEntry entry;

  @override
  Widget build(BuildContext context) {
    final credit = entry.isCredit;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: credit ? RechargColors.successBg : RechargColors.surface2,
            ),
            child: Icon(
              credit ? Icons.south_west_rounded : Icons.north_east_rounded,
              size: 18,
              color: credit ? RechargColors.success : RechargColors.text,
            ),
          ),
          const SizedBox(width: 11),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  entry.remarks.isNotEmpty
                      ? entry.remarks
                      : (credit ? 'Account Credit' : 'Bill Payment'),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w700,
                    color: RechargColors.text,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  '${entry.transactionId} · ${entry.datetime}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 11,
                    fontFamily: 'monospace',
                    color: RechargColors.textMute,
                  ),
                ),
              ],
            ),
          ),
          Text(
            '${credit ? '+' : '-'}${formatInr(entry.amount)}',
            style: TextStyle(
              fontSize: 13.5,
              fontWeight: FontWeight.w800,
              color: credit ? RechargColors.success : RechargColors.text,
            ),
          ),
        ],
      ),
    );
  }
}
