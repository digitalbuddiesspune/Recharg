import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../data/models/bbps_models.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/formatters.dart';
import '../../core/theme.dart';
import '../../core/widgets/bharat_connect_marks.dart';
import '../../core/widgets/hero_card.dart';
import '../../core/widgets/ink_tile_icon.dart';
import '../../core/widgets/operator_badge.dart';
import '../../core/widgets/service_section_card.dart';
import '../history/search_transaction_screen.dart';
import '../recharge/recharge_bills_hub_screen.dart';
import '../recharge/recharge_flow_screen.dart';
import '../support/support_screen.dart';

enum _OfferLogoType { mnemonic, assured, connect }

class _HomeOffer {
  const _HomeOffer({
    required this.title,
    required this.subtitle,
    required this.tag,
    required this.logoType,
    required this.icon,
    required this.gradient,
    required this.code,
    required this.terms,
    required this.category,
  });

  final String title;
  final String subtitle;
  final String tag;
  final _OfferLogoType logoType;
  final IconData icon;
  final LinearGradient gradient;
  final String code;
  final String terms;
  final String category;
}

const _offers = [
  _HomeOffer(
    title: 'Zero Fee 5G Prepaid Packs',
    subtitle: 'Jio, Airtel, Vi & BSNL',
    tag: 'INSTANT',
    logoType: _OfferLogoType.mnemonic,
    icon: Icons.bolt_rounded,
    gradient: RechargGradients.offerCrimson,
    code: '5GFAST',
    terms: 'Auto-detect your operator & circle in 1 second with instant BBPS confirmation.',
    category: 'Mobile Prepaid',
  ),
  _HomeOffer(
    title: 'Live Utility Bill Fetch',
    subtitle: 'Electricity · LPG · Cards',
    tag: 'B-ASSURED',
    logoType: _OfferLogoType.assured,
    icon: Icons.receipt_long_rounded,
    gradient: RechargGradients.offerBlack,
    code: 'BILLSAFE',
    terms: 'Fetch exact due amount directly from Bharat Connect billers and get instant B-Assured receipts.',
    category: 'Electricity',
  ),
  _HomeOffer(
    title: 'FASTag & Metro Top-Up',
    subtitle: 'ICICI FASTag · Delhi NCMC',
    tag: '1-TAP',
    logoType: _OfferLogoType.connect,
    icon: Icons.directions_car_rounded,
    gradient: RechargGradients.offerHybrid,
    code: 'TRANSIT1',
    terms: 'Recharge your toll tag or NCMC mobility card anytime via UPI, Debit Card, or Wallet.',
    category: 'Fastag',
  ),
];

/// Mirrors DadapayApp's `Home.tsx` layout & visual hierarchy in Recharg's
/// crimson-red and jet-black theme, powered by live `api.recharg.co` BBPS APIs.
class HomeScreen extends StatelessWidget {
  const HomeScreen({
    super.key,
    required this.store,
    required this.onSwitchTab,
  });

  final RechargStore store;
  final ValueChanged<int> onSwitchTab;

  void _openRecharge(
    BuildContext context, {
    String category = 'Mobile Prepaid',
    String? billerId,
  }) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => RechargeFlowScreen(
          store: store,
          initialCategory: category,
          initialBillerId: billerId,
        ),
      ),
    );
  }

  void _openHub(BuildContext context) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => RechargeBillsHubScreen(store: store),
      ),
    );
  }

  void _openSupport(BuildContext context) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => SupportScreen(store: store),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) {
        final billers = store.billers;
        final recent = store.transactions.take(3).toList();

        return SafeArea(
          bottom: false,
          child: Column(
            children: [
              // Brand header (mirrors DadapayApp Home.tsx greet bar)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
                child: Row(
                  children: [
                    Container(
                      width: 30,
                      height: 30,
                      decoration: const BoxDecoration(
                        shape: BoxShape.circle,
                        color: RechargColors.crimson,
                      ),
                      child: const Icon(
                        Icons.bolt_rounded,
                        color: Colors.white,
                        size: 18,
                      ),
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'recharg',
                      style: TextStyle(
                        fontSize: 21,
                        fontWeight: FontWeight.w900,
                        color: RechargColors.crimson,
                        letterSpacing: -0.5,
                      ),
                    ),
                    const Spacer(),
                    _HeaderIconButton(
                      icon: Icons.search_rounded,
                      tooltip: 'Search billers',
                      onTap: () => _openHub(context),
                    ),
                    const SizedBox(width: 10),
                    _HeaderIconButton(
                      icon: Icons.notifications_none_rounded,
                      tooltip: 'Refund & status alerts',
                      badgeCount: store.refunds.length,
                      onTap: () => onSwitchTab(2),
                    ),
                    const SizedBox(width: 10),
                    _HeaderIconButton(
                      icon: Icons.help_outline_rounded,
                      tooltip: 'Help & Support',
                      onTap: () => _openSupport(context),
                    ),
                  ],
                ),
              ),

              if (store.errorMessage != null)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 8,
                    ),
                    decoration: BoxDecoration(
                      color: RechargColors.crimsonTint,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: RechargColors.crimsonBorder),
                    ),
                    child: Row(
                      children: [
                        const Icon(
                          Icons.wifi_off_rounded,
                          size: 16,
                          color: RechargColors.crimson,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            store.errorMessage!,
                            style: const TextStyle(
                              fontSize: 12,
                              color: RechargColors.crimsonDark,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                        TextButton(
                          onPressed: store.refreshAll,
                          child: const Text(
                            'Retry',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),

              Expanded(
                child: RefreshIndicator(
                  color: RechargColors.crimson,
                  onRefresh: store.refreshAll,
                  child: ListView(
                    padding: const EdgeInsets.fromLTRB(16, 4, 16, 110),
                    children: [
                      // 1. Metallic Dark Hero Card (mirrors DadapayApp HeroCard)
                      RechargHeroCard(
                        balance: store.currentBalance,
                        billerCount: store.meta?.billerCount ?? billers.length,
                        txnCount:
                            store.meta?.txnCount ?? store.transactions.length,
                        mode: store.meta?.mode ?? 'sandbox',
                        onPayNow: () => _openRecharge(context),
                        onTapCard: () => onSwitchTab(2),
                      ),

                      // 2. Multi-Card Feature Carousel (Instant Mobile & DTH Packs + Utility/Card/OTT cards)
                      const SizedBox(height: 14),
                      _FeatureBannerCarousel(
                        onOpenCategory: (cat) =>
                            _openRecharge(context, category: cat),
                      ),

                      // 3. Bill Payments Card with B-Mnemonic & All Categories (same parent card style as Quick access)
                      Container(
                        margin: const EdgeInsets.only(top: 14),
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: RechargColors.surface,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: RechargColors.line),
                          boxShadow: [
                            BoxShadow(
                              color: RechargColors.ink.withValues(alpha: 0.04),
                              blurRadius: 12,
                              offset: const Offset(0, 4),
                            ),
                          ],
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                const BMnemonicMark(height: 24),
                                const SizedBox(width: 6),
                                const Expanded(
                                  child: Text(
                                    'Bill Payments',
                                    style: TextStyle(
                                      fontSize: 16.5,
                                      fontWeight: FontWeight.w800,
                                      color: RechargColors.text,
                                      letterSpacing: 0.1,
                                    ),
                                  ),
                                ),
                                GestureDetector(
                                  onTap: () => _openHub(context),
                                  child: const Text(
                                    'View All',
                                    style: TextStyle(
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w800,
                                      color: RechargColors.crimson,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),
                            LayoutBuilder(
                              builder: (context, constraints) {
                                const spacing = 8.0;
                                final tileWidth =
                                    (constraints.maxWidth - (spacing * 3)) / 4;
                                return Wrap(
                                  spacing: spacing,
                                  runSpacing: 14,
                                  children: const [
                                    'Mobile Prepaid',
                                    'Electricity',
                                    'Fastag',
                                    'Credit Card',
                                  ]
                                      .map(
                                        (key) => kServiceCategories.firstWhere(
                                          (c) => c.key == key,
                                        ),
                                      )
                                      .map((cat) {
                                    return SizedBox(
                                      width: tileWidth,
                                      child: GestureDetector(
                                        behavior: HitTestBehavior.opaque,
                                        onTap: () => _openRecharge(
                                          context,
                                          category: cat.key,
                                        ),
                                        child: Column(
                                          mainAxisSize: MainAxisSize.min,
                                          children: [
                                            InkTileIcon(
                                              icon: cat.icon,
                                              size: 52,
                                              iconSize: 22,
                                            ),
                                            const SizedBox(height: 8),
                                            Text(
                                              cat.shortLabel,
                                              textAlign: TextAlign.center,
                                              maxLines: 2,
                                              overflow: TextOverflow.ellipsis,
                                              style: const TextStyle(
                                                fontSize: 11.5,
                                                fontWeight: FontWeight.w600,
                                                color: RechargColors.text,
                                                height: 1.25,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    );
                                  }).toList(),
                                );
                              },
                            ),
                          ],
                        ),
                      ),

                      // 4. Quick access card in original glossy 3D circle ServiceSectionCard style
                      ServiceSectionCard(
                        title: 'Quick access',
                        promoIcon: Icons.verified_user_rounded,
                        promoText: '100% B-Assured · All BBPS bill categories',
                        onMore: () => _openHub(context),
                        items: [
                          ServiceTileData(
                            icon: Icons.receipt_long_rounded,
                            label: 'My bills',
                            onTap: () => onSwitchTab(1),
                          ),
                          ServiceTileData(
                            icon: Icons.front_hand_outlined,
                            label: 'Complaints',
                            accentCrimson: true,
                            onTap: () => _openSupport(context),
                          ),
                          ServiceTileData(
                            icon: Icons.manage_search_rounded,
                            label: 'Track payment',
                            onTap: () => Navigator.of(context).push(
                              MaterialPageRoute<void>(
                                builder: (_) =>
                                    SearchTransactionScreen(store: store),
                              ),
                            ),
                          ),
                          ServiceTileData(
                            icon: Icons.swap_horiz_rounded,
                            label: 'Transact',
                            onTap: () => _openRecharge(
                              context,
                              category: 'Mobile Prepaid',
                            ),
                          ),
                        ],
                      ),

                      // 5. Offers for You Carousel (mirrors DadapayApp Home offers)
                      const SizedBox(height: 18),
                      _SectionHeaderRow(
                        title: 'Highlights for You',
                        actionLabel: 'All Services',
                        onAction: () => _openHub(context),
                      ),
                      const SizedBox(height: 10),
                      SizedBox(
                        height: 162,
                        child: ListView.separated(
                          scrollDirection: Axis.horizontal,
                          itemCount: _offers.length,
                          separatorBuilder: (_, _) => const SizedBox(width: 12),
                          itemBuilder: (context, idx) {
                            final offer = _offers[idx];
                            return GestureDetector(
                              onTap: () => _showOfferSheet(context, offer),
                              child: Container(
                                width: 212,
                                padding: const EdgeInsets.all(15),
                                decoration: BoxDecoration(
                                  gradient: offer.gradient,
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Row(
                                      mainAxisAlignment:
                                          MainAxisAlignment.spaceBetween,
                                      children: [
                                        Container(
                                          width: 38,
                                          height: 38,
                                          decoration: BoxDecoration(
                                            shape: BoxShape.circle,
                                            color: Colors.white
                                                .withValues(alpha: 0.18),
                                          ),
                                          child: Icon(
                                            offer.icon,
                                            color: Colors.white,
                                            size: 20,
                                          ),
                                        ),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 9,
                                            vertical: 4,
                                          ),
                                          decoration: BoxDecoration(
                                            color: Colors.white
                                                .withValues(alpha: 0.2),
                                            borderRadius:
                                                BorderRadius.circular(20),
                                          ),
                                          child: Text(
                                            offer.tag == 'B-ASSURED'
                                                ? 'VERIFIED'
                                                : offer.tag,
                                            style: const TextStyle(
                                              color: Colors.white,
                                              fontSize: 9.5,
                                              fontWeight: FontWeight.w800,
                                              letterSpacing: 0.5,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),
                                    Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          offer.title,
                                          maxLines: 2,
                                          overflow: TextOverflow.ellipsis,
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontSize: 15,
                                            fontWeight: FontWeight.w800,
                                            height: 1.25,
                                          ),
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          offer.subtitle,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            color: Colors.white
                                                .withValues(alpha: 0.8),
                                            fontSize: 11.5,
                                          ),
                                        ),
                                      ],
                                    ),
                                    const Row(
                                      children: [
                                        Text(
                                          'Open now',
                                          style: TextStyle(
                                            color: Colors.white,
                                            fontSize: 12.5,
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                        SizedBox(width: 3),
                                        Icon(
                                          Icons.chevron_right_rounded,
                                          color: Colors.white,
                                          size: 16,
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
                      ),

                      // 7. Live Verified Service Providers from api.recharg.co
                      if (billers.isNotEmpty) ...[
                        const SizedBox(height: 20),
                        _SectionHeaderRow(
                          title: 'Verified Billers (${billers.length})',
                          actionLabel: 'Explore All',
                          onAction: () => _openHub(context),
                        ),
                        const SizedBox(height: 10),
                        SizedBox(
                          height: 116,
                          child: ListView.separated(
                            scrollDirection: Axis.horizontal,
                            itemCount: billers.length,
                            separatorBuilder: (_, _) =>
                                const SizedBox(width: 10),
                            itemBuilder: (context, idx) {
                              final Biller b = billers[idx];
                              return GestureDetector(
                                onTap: () => _openRecharge(
                                  context,
                                  category: b.billerCategory,
                                  billerId: b.billerId,
                                ),
                                child: Container(
                                  width: 148,
                                  padding: const EdgeInsets.all(12),
                                  decoration: BoxDecoration(
                                    color: RechargColors.surface,
                                    borderRadius: BorderRadius.circular(16),
                                    border:
                                        Border.all(color: RechargColors.line),
                                  ),
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    mainAxisAlignment:
                                        MainAxisAlignment.spaceBetween,
                                    children: [
                                      Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.spaceBetween,
                                        children: [
                                          OperatorBadge(
                                            billerId: b.billerId,
                                            name: b.displayName,
                                            size: 34,
                                          ),
                                          Container(
                                            width: 8,
                                            height: 8,
                                            decoration: const BoxDecoration(
                                              shape: BoxShape.circle,
                                              color: RechargColors.success,
                                            ),
                                          ),
                                        ],
                                      ),
                                      Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            b.displayName,
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                            style: const TextStyle(
                                              fontSize: 13,
                                              fontWeight: FontWeight.w800,
                                              color: RechargColors.text,
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            b.billerCategory,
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
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
                        ),
                      ],

                      // 8. Recent Payments Quick Repeat Strip
                      if (recent.isNotEmpty) ...[
                        const SizedBox(height: 20),
                        _SectionHeaderRow(
                          title: 'Recent Payments',
                          actionLabel: 'View All',
                          onAction: () => onSwitchTab(1),
                        ),
                        const SizedBox(height: 10),
                        Container(
                          decoration: BoxDecoration(
                            color: RechargColors.surface,
                            borderRadius: BorderRadius.circular(18),
                            border: Border.all(color: RechargColors.line),
                          ),
                          child: Column(
                            children: [
                              for (var i = 0; i < recent.length; i++) ...[
                                if (i > 0)
                                  const Divider(
                                    height: 1,
                                    indent: 14,
                                    endIndent: 14,
                                  ),
                                _RecentTxnTile(
                                  txn: recent[i],
                                  onRepeat: () => _openRecharge(
                                    context,
                                    category: recent[i].billerCategory,
                                    billerId: recent[i].billerId,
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

  void _showOfferSheet(BuildContext context, _HomeOffer offer) {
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
                  Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(
                      color: RechargColors.crimsonTint,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Icon(
                      offer.icon,
                      color: RechargColors.crimson,
                      size: 24,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          offer.title,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w800,
                            color: RechargColors.text,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          offer.subtitle,
                          style: const TextStyle(
                            fontSize: 12.5,
                            color: RechargColors.textDim,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: RechargColors.bg,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: RechargColors.line),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'BBPS BENEFIT CODE',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              color: RechargColors.textMute,
                              letterSpacing: 1,
                            ),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            offer.code,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w900,
                              color: RechargColors.text,
                              letterSpacing: 1,
                            ),
                          ),
                        ],
                      ),
                    ),
                    FilledButton.icon(
                      style: FilledButton.styleFrom(
                        backgroundColor: RechargColors.ink,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                      onPressed: () {
                        Clipboard.setData(ClipboardData(text: offer.code));
                        Navigator.pop(ctx);
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Code ${offer.code} copied')),
                        );
                      },
                      icon: const Icon(Icons.copy_rounded, size: 15),
                      label: const Text('Copy'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Text(
                offer.terms,
                style: const TextStyle(
                  fontSize: 12.5,
                  color: RechargColors.textDim,
                  height: 1.45,
                ),
              ),
              const SizedBox(height: 18),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: RechargColors.crimson,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  onPressed: () {
                    Navigator.pop(ctx);
                    _openRecharge(context, category: offer.category);
                  },
                  child: const Text(
                    'Continue to Recharge',
                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800),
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

class _HeaderIconButton extends StatelessWidget {
  const _HeaderIconButton({
    required this.icon,
    required this.tooltip,
    required this.onTap,
    this.badgeCount = 0,
  });

  final IconData icon;
  final String tooltip;
  final VoidCallback onTap;
  final int badgeCount;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Tooltip(
        message: tooltip,
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: RechargColors.surface,
                shape: BoxShape.circle,
                border: Border.all(color: RechargColors.line),
              ),
              child: Icon(icon, size: 19, color: RechargColors.text),
            ),
            if (badgeCount > 0)
              Positioned(
                top: -2,
                right: -2,
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 5,
                    vertical: 1,
                  ),
                  decoration: BoxDecoration(
                    color: RechargColors.crimson,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    '$badgeCount',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 9.5,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _SectionHeaderRow extends StatelessWidget {
  const _SectionHeaderRow({
    required this.title,
    required this.actionLabel,
    required this.onAction,
  });

  final String title;
  final String actionLabel;
  final VoidCallback onAction;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          title,
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w800,
            color: RechargColors.text,
          ),
        ),
        GestureDetector(
          onTap: onAction,
          child: Text(
            actionLabel,
            style: const TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w800,
              color: RechargColors.crimson,
            ),
          ),
        ),
      ],
    );
  }
}

class _RecentTxnTile extends StatelessWidget {
  const _RecentTxnTile({required this.txn, required this.onRepeat});

  final TransactionItem txn;
  final VoidCallback onRepeat;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
      child: Row(
        children: [
          OperatorBadge(
            billerId: txn.billerId,
            name: txn.billerName,
            size: 38,
          ),
          const SizedBox(width: 11),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  txn.billerName,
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
                  txn.primaryParamValue.isNotEmpty
                      ? txn.primaryParamValue
                      : txn.billerCategory,
                  style: const TextStyle(
                    fontSize: 11.5,
                    color: RechargColors.textMute,
                    fontFamily: 'monospace',
                  ),
                ),
              ],
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                formatPaise(txn.amountPaise),
                style: const TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w800,
                  color: RechargColors.text,
                ),
              ),
              const SizedBox(height: 4),
              GestureDetector(
                onTap: onRepeat,
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: RechargColors.ink),
                  ),
                  child: const Text(
                    'REPEAT',
                    style: TextStyle(
                      fontSize: 9.5,
                      fontWeight: FontWeight.w800,
                      color: RechargColors.ink,
                      letterSpacing: 0.4,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _FeatureBannerCarousel extends StatefulWidget {
  const _FeatureBannerCarousel({required this.onOpenCategory});

  final ValueChanged<String> onOpenCategory;

  @override
  State<_FeatureBannerCarousel> createState() => _FeatureBannerCarouselState();
}

class _FeatureBannerCarouselState extends State<_FeatureBannerCarousel> {
  late final PageController _pageCtrl;
  int _activeIdx = 0;

  static const _slides = <({
    String tag,
    String title,
    String subtitle,
    String category,
    IconData icon,
    List<Color> colors,
  })>[
    (
      tag: 'LIVE · AUTO OPERATOR DETECT',
      title: 'Instant Mobile & DTH Packs',
      subtitle:
          'Enter 10 digits · Operator & circle auto-fetch · Instant receipt',
      category: 'Mobile Prepaid',
      icon: Icons.bolt_rounded,
      colors: [Color(0xFFB30000), Color(0xFF141821)],
    ),
    (
      tag: 'LIVE BILL FETCH · BBPS',
      title: 'Electricity, Gas & Smart Meters',
      subtitle:
          'Fetch MSEDCL Electricity, HP Gas & Prepaid Meter dues in 1 tap',
      category: 'Electricity',
      icon: Icons.electric_bolt_rounded,
      colors: [Color(0xFF7F1D1D), Color(0xFF111318)],
    ),
    (
      tag: 'FASTAG · TRANSIT · CARDS',
      title: 'Credit Card, FASTag & NCMC',
      subtitle:
          'Instant HDFC Credit Card, ICICI FASTag & Delhi Metro NCMC top-up',
      category: 'Credit Card',
      icon: Icons.credit_card_rounded,
      colors: [Color(0xFF111318), Color(0xFF1E3A8A)],
    ),
    (
      tag: 'HD PACKS · OTT PLANS',
      title: 'DTH & ZEE5 Subscriptions',
      subtitle:
          'Tata Play, Dish TV & ZEE5 annual plans with instant confirmation',
      category: 'DTH',
      icon: Icons.live_tv_rounded,
      colors: [Color(0xFF4C1D95), Color(0xFF991B1B)],
    ),
    (
      tag: 'PFRDA · B-ASSURED',
      title: 'NPS Pension Contributions',
      subtitle:
          'Quick Tier I & Tier II NPS contributions with B-Assured receipt',
      category: 'National Pension System',
      icon: Icons.account_balance_rounded,
      colors: [Color(0xFF0F172A), Color(0xFF065F46)],
    ),
  ];

  @override
  void initState() {
    super.initState();
    _pageCtrl = PageController(viewportFraction: 0.92);
  }

  @override
  void dispose() {
    _pageCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(
          height: 116,
          child: PageView.builder(
            controller: _pageCtrl,
            padEnds: false,
            clipBehavior: Clip.none,
            itemCount: _slides.length,
            onPageChanged: (idx) => setState(() => _activeIdx = idx),
            itemBuilder: (context, idx) {
              final s = _slides[idx];
              return Padding(
                padding: EdgeInsets.only(
                  right: idx == _slides.length - 1 ? 0 : 10,
                ),
                child: GestureDetector(
                  onTap: () => widget.onOpenCategory(s.category),
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                        colors: s.colors,
                      ),
                      borderRadius: BorderRadius.circular(18),
                      boxShadow: [
                        BoxShadow(
                          color: RechargColors.ink.withValues(alpha: 0.14),
                          blurRadius: 14,
                          offset: const Offset(0, 6),
                        ),
                      ],
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text(
                                s.tag,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 9.5,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: 1.2,
                                  color: Colors.white.withValues(alpha: 0.72),
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                s.title,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 16.5,
                                  fontWeight: FontWeight.w800,
                                  color: Colors.white,
                                ),
                              ),
                              const SizedBox(height: 3),
                              Text(
                                s.subtitle,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 11.2,
                                  color: Colors.white.withValues(alpha: 0.8),
                                  height: 1.3,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 10),
                        Container(
                          width: 56,
                          height: 56,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: Colors.white.withValues(alpha: 0.14),
                          ),
                          child: Icon(
                            s.icon,
                            size: 28,
                            color: RechargColors.gold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ),
        const SizedBox(height: 10),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            for (var i = 0; i < _slides.length; i++)
              AnimatedContainer(
                duration: const Duration(milliseconds: 220),
                margin: const EdgeInsets.symmetric(horizontal: 3),
                height: 6,
                width: _activeIdx == i ? 18 : 6,
                decoration: BoxDecoration(
                  color: _activeIdx == i
                      ? RechargColors.crimson
                      : RechargColors.line,
                  borderRadius: BorderRadius.circular(999),
                ),
              ),
          ],
        ),
      ],
    );
  }
}
