import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../data/models/bbps_models.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/formatters.dart';
import '../../core/theme.dart';
import '../../core/widgets/bharat_connect_marks.dart';
import '../../core/widgets/hero_card.dart';
import '../../core/widgets/operator_badge.dart';
import '../../core/widgets/service_section_card.dart';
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

                      // 2. Dark Crimson Feature Banner (mirrors DadapayApp rdBanner)
                      GestureDetector(
                        onTap: () => _openRecharge(
                          context,
                          category: 'Mobile Prepaid',
                        ),
                        child: Container(
                          margin: const EdgeInsets.only(top: 14),
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            gradient: RechargGradients.crimsonHero,
                            borderRadius: BorderRadius.circular(18),
                            boxShadow: [
                              BoxShadow(
                                color: RechargColors.ink.withValues(alpha: 0.16),
                                blurRadius: 16,
                                offset: const Offset(0, 8),
                              ),
                            ],
                          ),
                          child: Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'LIVE · AUTO OPERATOR DETECT',
                                      style: TextStyle(
                                        fontSize: 9.5,
                                        fontWeight: FontWeight.w800,
                                        letterSpacing: 1.3,
                                        color:
                                            Colors.white.withValues(alpha: 0.7),
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    const Text(
                                      'Instant Mobile & DTH Packs',
                                      style: TextStyle(
                                        fontSize: 17.5,
                                        fontWeight: FontWeight.w800,
                                        color: Colors.white,
                                      ),
                                    ),
                                    const SizedBox(height: 3),
                                    Text(
                                      'Enter 10 digits · Operator & circle auto-fetch · Instant receipt',
                                      style: TextStyle(
                                        fontSize: 11.5,
                                        color:
                                            Colors.white.withValues(alpha: 0.78),
                                        height: 1.35,
                                      ),
                                    ),
                                    const SizedBox(height: 11),
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 12,
                                        vertical: 6,
                                      ),
                                      decoration: BoxDecoration(
                                        color: Colors.white,
                                        borderRadius: BorderRadius.circular(999),
                                      ),
                                      child: const Row(
                                        mainAxisSize: MainAxisSize.min,
                                        children: [
                                          Text(
                                            'Recharge now',
                                            style: TextStyle(
                                              fontSize: 12,
                                              fontWeight: FontWeight.w800,
                                              color: RechargColors.text,
                                            ),
                                          ),
                                          SizedBox(width: 3),
                                          Icon(
                                            Icons.chevron_right_rounded,
                                            size: 15,
                                            color: RechargColors.crimson,
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(width: 10),
                              Container(
                                width: 66,
                                height: 66,
                                alignment: Alignment.center,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: Colors.white,
                                  boxShadow: [
                                    BoxShadow(
                                      color: RechargColors.ink
                                          .withValues(alpha: 0.18),
                                      blurRadius: 12,
                                      offset: const Offset(0, 4),
                                    ),
                                  ],
                                ),
                                child: const BMnemonicMark(height: 40),
                              ),
                            ],
                          ),
                        ),
                      ),

                      // 3. Service Section 1: Stage 1 "B" Mnemonic at Bill Payments entry
                      ServiceSectionCard(
                        title: 'Bill Payments',
                        titleTrailing: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: RechargColors.line,
                            ),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              BMnemonicMark(height: 22),
                              SizedBox(width: 6),
                              Text(
                                'Pay Bill',
                                style: TextStyle(
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w800,
                                  color: RechargColors.text,
                                ),
                              ),
                            ],
                          ),
                        ),
                        promoIcon: Icons.bolt_rounded,
                        promoText: 'Auto-detect Jio, Airtel, Vi & BSNL plans',
                        onMore: () => _openHub(context),
                        items: [
                          ServiceTileData(
                            customChild: const BMnemonicMark(height: 38),
                            label: 'Pay Bills',
                            lightSurface: true,
                            onTap: () => _openHub(context),
                          ),
                          ServiceTileData(
                            icon: Icons.smartphone_rounded,
                            label: 'Mobile\nPrepaid',
                            accentCrimson: true,
                            onTap: () => _openRecharge(
                              context,
                              category: 'Mobile Prepaid',
                            ),
                          ),
                          ServiceTileData(
                            icon: Icons.live_tv_rounded,
                            label: 'DTH\nRecharge',
                            onTap: () =>
                                _openRecharge(context, category: 'DTH'),
                          ),
                          ServiceTileData(
                            icon: Icons.bolt_rounded,
                            label: 'Electricity\nBill',
                            onTap: () => _openRecharge(
                              context,
                              category: 'Electricity',
                            ),
                          ),
                        ],
                      ),

                      // 4. Service Section 2: Transit, Cards & OTT
                      ServiceSectionCard(
                        title: 'Transit, Cards & OTT',
                        promoIcon: Icons.credit_card_rounded,
                        promoText: 'Pay HDFC cards, FASTag & ZEE5 in 1 click',
                        onMore: () => _openHub(context),
                        items: [
                          ServiceTileData(
                            icon: Icons.directions_car_rounded,
                            label: 'FASTag\nRecharge',
                            onTap: () =>
                                _openRecharge(context, category: 'Fastag'),
                          ),
                          ServiceTileData(
                            icon: Icons.credit_card_rounded,
                            label: 'Credit\nCard',
                            accentCrimson: true,
                            onTap: () => _openRecharge(
                              context,
                              category: 'Credit Card',
                            ),
                          ),
                          ServiceTileData(
                            icon: Icons.directions_subway_rounded,
                            label: 'Metro\nNCMC',
                            onTap: () => _openRecharge(
                              context,
                              category: 'NCMC Recharge',
                            ),
                          ),
                          ServiceTileData(
                            icon: Icons.play_circle_fill_rounded,
                            label: 'OTT &\nSubs',
                            onTap: () => _openRecharge(
                              context,
                              category: 'Subscription',
                            ),
                          ),
                        ],
                      ),

                      // 5. Service Section 3: Smart Utilities & Care
                      ServiceSectionCard(
                        title: 'Utilities & Support',
                        promoIcon: Icons.verified_user_rounded,
                        promoText: '100% B-Assured · Track & raise NPCI tickets',
                        onMore: () => _openSupport(context),
                        items: [
                          ServiceTileData(
                            icon: Icons.speed_rounded,
                            label: 'Prepaid\nMeter',
                            onTap: () => _openRecharge(
                              context,
                              category: 'Prepaid Meter',
                            ),
                          ),
                          ServiceTileData(
                            icon: Icons.account_balance_rounded,
                            label: 'NPS\nPension',
                            onTap: () => _openRecharge(
                              context,
                              category: 'National Pension System',
                            ),
                          ),
                          ServiceTileData(
                            icon: Icons.track_changes_rounded,
                            label: 'Track\nPayment',
                            onTap: () => onSwitchTab(1),
                          ),
                          ServiceTileData(
                            icon: Icons.support_agent_rounded,
                            label: 'Help &\nTickets',
                            accentCrimson: true,
                            onTap: () => _openSupport(context),
                          ),
                        ],
                      ),

                      // 6. Offers for You Carousel (mirrors DadapayApp Home offers)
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
                                            horizontal: 8,
                                            vertical: 4,
                                          ),
                                          decoration: BoxDecoration(
                                            color: Colors.white,
                                            borderRadius:
                                                BorderRadius.circular(10),
                                          ),
                                          child: switch (offer.logoType) {
                                            _OfferLogoType.assured =>
                                              const BAssuredLogoMark(height: 24),
                                            _OfferLogoType.connect =>
                                              const BharatConnectLogoMark(
                                                height: 20,
                                              ),
                                            _OfferLogoType.mnemonic => Row(
                                              mainAxisSize: MainAxisSize.min,
                                              children: [
                                                const BMnemonicMark(height: 15),
                                                const SizedBox(width: 4),
                                                Text(
                                                  offer.tag,
                                                  style: const TextStyle(
                                                    color: RechargColors.text,
                                                    fontSize: 9.5,
                                                    fontWeight: FontWeight.w900,
                                                    letterSpacing: 0.5,
                                                  ),
                                                ),
                                              ],
                                            ),
                                          },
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
