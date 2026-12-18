import 'package:flutter/material.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/formatters.dart';
import '../../core/theme.dart';
import '../../core/widgets/ink_tile_icon.dart';
import '../company/company_info_screen.dart';
import '../company/legal_docs_screen.dart';
import '../history/search_transaction_screen.dart';
import '../recharge/recharge_bills_hub_screen.dart';
import '../recharge/recharge_flow_screen.dart';
import '../support/support_screen.dart';

/// Mirrors DadapayApp's `Manage.tsx` (Account):
/// Dark metallic profile hero, wallet strip with crimson Pay Now CTA,
/// 4 glossy 3D quick tiles, and grouped navigation cards.
class AccountScreen extends StatelessWidget {
  const AccountScreen({
    super.key,
    required this.store,
    required this.onSwitchTab,
  });

  final RechargStore store;
  final ValueChanged<int> onSwitchTab;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) {
        final mode = (store.meta?.mode ?? 'sandbox').toUpperCase();
        final spec = store.meta?.specVersion ?? '2.8.7';

        return SafeArea(
          bottom: false,
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
                child: Row(
                  children: [
                    const Text(
                      'Account',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w900,
                        color: RechargColors.text,
                      ),
                    ),
                    const Spacer(),
                    IconButton(
                      onPressed: () => Navigator.of(context).push(
                        MaterialPageRoute<void>(
                          builder: (_) => SupportScreen(store: store),
                        ),
                      ),
                      icon: const Icon(Icons.help_outline_rounded),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 110),
                  children: [
                    // Profile Hero (mirrors DadapayApp Manage hero)
                    Container(
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        gradient: RechargGradients.inkDeep,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Column(
                        children: [
                          Row(
                            children: [
                              Container(
                                width: 48,
                                height: 48,
                                decoration: const BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: RechargColors.crimson,
                                ),
                                alignment: Alignment.center,
                                child: const Text(
                                  'R',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 20,
                                    fontWeight: FontWeight.w900,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 13),
                              const Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Ramesh Agrawal',
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontSize: 17,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                    SizedBox(height: 2),
                                    Text(
                                      '+91 98925 06507',
                                      style: TextStyle(
                                        color: Colors.white60,
                                        fontSize: 12.5,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),
                          Divider(
                            color: Colors.white.withValues(alpha: 0.12),
                            height: 1,
                          ),
                          const SizedBox(height: 12),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.white,
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: const Row(
                                  children: [
                                    Icon(
                                      Icons.verified_user_rounded,
                                      size: 13,
                                      color: RechargColors.crimson,
                                    ),
                                    SizedBox(width: 5),
                                    Text(
                                      'B-Assured Member',
                                      style: TextStyle(
                                        color: RechargColors.text,
                                        fontSize: 11,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              Text(
                                'BBPS v$spec · $mode',
                                style: const TextStyle(
                                  color: Colors.white60,
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),

                    // Wallet Balance Strip
                    const SizedBox(height: 14),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: RechargColors.surface,
                        borderRadius: BorderRadius.circular(18),
                        border: Border.all(color: RechargColors.line),
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'Wallet Balance',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: RechargColors.textMute,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                const SizedBox(height: 3),
                                Text(
                                  formatInr(store.currentBalance),
                                  style: const TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.w900,
                                    color: RechargColors.text,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          FilledButton(
                            style: FilledButton.styleFrom(
                              backgroundColor: RechargColors.crimson,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                            ),
                            onPressed: () => Navigator.of(context).push(
                              MaterialPageRoute<void>(
                                builder: (_) => RechargeFlowScreen(store: store),
                              ),
                            ),
                            child: const Text(
                              'Pay Now',
                              style: TextStyle(fontWeight: FontWeight.w800),
                            ),
                          ),
                        ],
                      ),
                    ),

                    // 4 Quick 3D Tiles (mirrors DadapayApp Manage quick row)
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        _QuickTile(
                          icon: Icons.bolt_rounded,
                          label: 'Recharge',
                          crimson: true,
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => RechargeFlowScreen(store: store),
                            ),
                          ),
                        ),
                        _QuickTile(
                          icon: Icons.receipt_long_rounded,
                          label: 'History',
                          onTap: () => onSwitchTab(1),
                        ),
                        _QuickTile(
                          icon: Icons.account_balance_wallet_rounded,
                          label: 'Passbook',
                          onTap: () => onSwitchTab(2),
                        ),
                        _QuickTile(
                          icon: Icons.support_agent_rounded,
                          label: 'Support',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => SupportScreen(store: store),
                            ),
                          ),
                        ),
                      ],
                    ),

                    // Grouped Lists
                    const SizedBox(height: 20),
                    const _GroupTitle('Bill Payments & Services'),
                    _MenuCard(
                      rows: [
                        _MenuRowData(
                          icon: Icons.grid_view_rounded,
                          title: 'All Categories',
                          subtitle:
                              '${store.billers.length} live verified billers',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) =>
                                  RechargeBillsHubScreen(store: store),
                            ),
                          ),
                        ),
                        _MenuRowData(
                          icon: Icons.smartphone_rounded,
                          title: 'Mobile Prepaid Recharge',
                          subtitle: 'Live operator & circle auto-detection',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => RechargeFlowScreen(
                                store: store,
                                initialCategory: 'Mobile Prepaid',
                              ),
                            ),
                          ),
                        ),
                        _MenuRowData(
                          icon: Icons.credit_card_rounded,
                          title: 'Credit Card & Utility Bills',
                          subtitle: 'MSEDCL Electricity, HP Gas, HDFC Card',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => RechargeFlowScreen(
                                store: store,
                                initialCategory: 'Electricity',
                              ),
                            ),
                          ),
                        ),
                        _MenuRowData(
                          icon: Icons.manage_search_rounded,
                          title: 'Search Transaction',
                          subtitle: 'B-Connect TXN ID or Mobile + OTP & Date Range',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) =>
                                  SearchTransactionScreen(store: store),
                            ),
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(height: 18),
                    const _GroupTitle('Legal & Policies'),
                    _MenuCard(
                      rows: [
                        _MenuRowData(
                          icon: Icons.apartment_rounded,
                          title: 'About Dramivo Private Limited',
                          subtitle: 'CIN, GSTIN, PAN, TAN, Udyam & Directors',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => const CompanyInfoScreen(),
                            ),
                          ),
                        ),
                        _MenuRowData(
                          icon: Icons.privacy_tip_rounded,
                          title: 'Privacy Policy',
                          subtitle: 'DPDP Act 2023 & data protection',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) =>
                                  const LegalDocsScreen(initialIndex: 0),
                            ),
                          ),
                        ),
                        _MenuRowData(
                          icon: Icons.description_rounded,
                          title: 'Terms & Conditions',
                          subtitle: 'Platform terms, BBPS rules & jurisdiction',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) =>
                                  const LegalDocsScreen(initialIndex: 1),
                            ),
                          ),
                        ),
                        _MenuRowData(
                          icon: Icons.currency_rupee_rounded,
                          title: 'Refund & Cancellation Policy',
                          subtitle: 'Auto-reversals, failed orders & RBI TAT',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) =>
                                  const LegalDocsScreen(initialIndex: 2),
                            ),
                          ),
                        ),
                        _MenuRowData(
                          icon: Icons.gavel_rounded,
                          title: 'Grievance Redressal Policy',
                          subtitle: 'NPCI CMS cooling period & escalation',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) =>
                                  const LegalDocsScreen(initialIndex: 3),
                            ),
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(height: 18),
                    const _GroupTitle('Support'),
                    _MenuCard(
                      rows: [
                        _MenuRowData(
                          icon: Icons.support_agent_rounded,
                          title: 'NPCI BBPS Help & Complaints',
                          subtitle:
                              '${store.complaints.length} support ticket(s)',
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => SupportScreen(store: store),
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
        );
      },
    );
  }
}

class _QuickTile extends StatelessWidget {
  const _QuickTile({
    required this.icon,
    required this.label,
    required this.onTap,
    this.crimson = false,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool crimson;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Column(
          children: [
            InkTileIcon(
              icon: icon,
              size: 50,
              iconSize: 21,
              accentCrimson: crimson,
            ),
            const SizedBox(height: 7),
            Text(
              label,
              style: const TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w700,
                color: RechargColors.text,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _GroupTitle extends StatelessWidget {
  const _GroupTitle(this.text);
  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(left: 2, bottom: 8),
      child: Text(
        text,
        style: const TextStyle(
          fontSize: 15,
          fontWeight: FontWeight.w800,
          color: RechargColors.text,
        ),
      ),
    );
  }
}

class _MenuRowData {
  const _MenuRowData({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;
}

class _MenuCard extends StatelessWidget {
  const _MenuCard({required this.rows});

  final List<_MenuRowData> rows;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: RechargColors.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: const BorderSide(color: RechargColors.line),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        children: [
          for (var i = 0; i < rows.length; i++) ...[
            if (i > 0) const Divider(height: 1, indent: 14, endIndent: 14),
            ListTile(
              onTap: rows[i].onTap,
              leading: Container(
                width: 36,
                height: 36,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: RechargColors.surface2,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(rows[i].icon, size: 19, color: RechargColors.text),
              ),
              title: Text(
                rows[i].title,
                style: const TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w700,
                  color: RechargColors.text,
                ),
              ),
              subtitle: Text(
                rows[i].subtitle,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 11.5,
                  color: RechargColors.textMute,
                ),
              ),
              trailing: const Icon(
                Icons.chevron_right_rounded,
                color: RechargColors.textMute,
              ),
            ),
          ],
        ],
      ),
    );
  }
}
