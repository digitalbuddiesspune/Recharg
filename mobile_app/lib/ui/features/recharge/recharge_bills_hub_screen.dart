import 'package:flutter/material.dart';
import '../../../data/models/bbps_models.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/formatters.dart';
import '../../core/theme.dart';
import '../../core/widgets/bharat_connect_marks.dart';
import '../../core/widgets/ink_tile_icon.dart';
import '../../core/widgets/operator_badge.dart';
import '../support/support_screen.dart';
import 'recharge_flow_screen.dart';

/// Mirrors DadapayApp's `RechargeBills.tsx`:
/// Dark crimson-ink gradient hero header extending under status bar, floating
/// search bar overlapping the hero bottom edge, Suggested card, and categorized
/// BBPS grids + live biller search.
class RechargeBillsHubScreen extends StatefulWidget {
  const RechargeBillsHubScreen({super.key, required this.store});

  final RechargStore store;

  @override
  State<RechargeBillsHubScreen> createState() => _RechargeBillsHubScreenState();
}

class _RechargeBillsHubScreenState extends State<RechargeBillsHubScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _query = '';
  bool _searchOpen = false;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openFlow(String category, {String? billerId}) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => RechargeFlowScreen(
          store: widget.store,
          initialCategory: category,
          initialBillerId: billerId,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final topInset = MediaQuery.of(context).padding.top;
    final q = _query.trim().toLowerCase();

    final matchingBillers = q.isEmpty
        ? const <Biller>[]
        : widget.store.billers.where((b) {
            return b.billerName.toLowerCase().contains(q) ||
                b.billerAliasName.toLowerCase().contains(q) ||
                b.billerCategory.toLowerCase().contains(q);
          }).toList();

    return Scaffold(
      backgroundColor: RechargColors.bg,
      body: Column(
        children: [
          // Clean white header so original full-color Bharat Connect logo has maximum visibility
          Container(
            width: double.infinity,
            padding: EdgeInsets.fromLTRB(16, topInset + 8, 16, 18),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(
                bottom: BorderSide(color: RechargColors.line, width: 1),
              ),
              borderRadius: BorderRadius.vertical(bottom: Radius.circular(24)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    _HeroCircleButton(
                      icon: Icons.arrow_back_rounded,
                      onTap: () => Navigator.of(context).pop(),
                    ),
                    const SizedBox(width: 8),
                    _HeroCircleButton(
                      icon: Icons.support_agent_rounded,
                      onTap: () => Navigator.of(context).push(
                        MaterialPageRoute<void>(
                          builder: (_) => SupportScreen(store: widget.store),
                        ),
                      ),
                    ),
                    const Spacer(),
                    // Stage 2: Mandatory original full-color Bharat Connect logo top-right on white
                    const BharatConnectLogoMark(height: 34),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.center,
                  children: [
                    const Expanded(
                      child: Text(
                        'Bill Payments & Recharges',
                        style: TextStyle(
                          fontSize: 21,
                          fontWeight: FontWeight.w900,
                          color: RechargColors.text,
                          letterSpacing: -0.2,
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    _HeroCircleButton(
                      icon: _searchOpen
                          ? Icons.close_rounded
                          : Icons.search_rounded,
                      onTap: () {
                        setState(() {
                          if (_searchOpen) {
                            _searchOpen = false;
                            _searchController.clear();
                            _query = '';
                          } else {
                            _searchOpen = true;
                          }
                        });
                      },
                    ),
                  ],
                ),
                const SizedBox(height: 5),
                const Row(
                  children: [
                    Icon(
                      Icons.verified_user_rounded,
                      size: 13,
                      color: RechargColors.crimson,
                    ),
                    SizedBox(width: 6),
                    Text(
                      'Bharat Connect · pay any bill in seconds',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        color: RechargColors.textDim,
                      ),
                    ),
                  ],
                ),
                if (_searchOpen) ...[
                  const SizedBox(height: 12),
                  Container(
                    decoration: BoxDecoration(
                      color: RechargColors.bg,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: RechargColors.line),
                    ),
                    child: TextField(
                      controller: _searchController,
                      autofocus: true,
                      onChanged: (v) => setState(() => _query = v),
                      decoration: InputDecoration(
                        hintText: 'Search for a biller or service (e.g. Jio, MSEDCL)',
                        prefixIcon: const Icon(
                          Icons.search_rounded,
                          color: RechargColors.textMute,
                        ),
                        suffixIcon: _query.isNotEmpty
                            ? IconButton(
                                onPressed: () {
                                  _searchController.clear();
                                  setState(() => _query = '');
                                },
                                icon: const Icon(Icons.close_rounded, size: 18),
                              )
                            : null,
                        border: InputBorder.none,
                        enabledBorder: InputBorder.none,
                        focusedBorder: InputBorder.none,
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 12,
                        ),
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),

          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 32),
              children: [
                if (q.isNotEmpty) ...[
                  Material(
                    color: RechargColors.surface,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(18),
                      side: const BorderSide(color: RechargColors.line),
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Matching Billers (${matchingBillers.length})',
                          style: const TextStyle(
                            fontSize: 14.5,
                            fontWeight: FontWeight.w800,
                            color: RechargColors.text,
                          ),
                        ),
                        const SizedBox(height: 10),
                        if (matchingBillers.isEmpty)
                          const Text(
                            'No matching billers found. Try searching Airtel, Jio, Tata Play, MSEDCL, FASTag, or HDFC.',
                            style: TextStyle(
                              fontSize: 12.5,
                              color: RechargColors.textDim,
                            ),
                          )
                        else
                          ...matchingBillers.map(
                            (b) => ListTile(
                              contentPadding: EdgeInsets.zero,
                              leading: OperatorBadge(
                                billerId: b.billerId,
                                name: b.displayName,
                                size: 38,
                              ),
                              title: Text(
                                b.displayName,
                                style: const TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              subtitle: Text(
                                '${b.billerCategory} · ${b.billerCoverage}',
                                style: const TextStyle(
                                  fontSize: 11.5,
                                  color: RechargColors.textMute,
                                ),
                              ),
                              trailing: const Icon(
                                Icons.chevron_right_rounded,
                                color: RechargColors.crimson,
                              ),
                              onTap: () => _openFlow(
                                b.billerCategory,
                                billerId: b.billerId,
                              ),
                            ),
                          ),
                      ],
                    ),
                    ),
                  ),
                  const SizedBox(height: 14),
                ],

                // Suggested for you card
                _HubSectionCard(
                  title: 'Suggested for you',
                  showDot: true,
                  categories: const [
                    'Mobile Prepaid',
                    'Electricity',
                    'Fastag',
                    'Credit Card',
                  ],
                  onSelect: _openFlow,
                ),

                _HubSectionCard(
                  title: 'Telecom & Entertainment',
                  categories: const [
                    'Mobile Prepaid',
                    'DTH',
                    'Subscription',
                  ],
                  onSelect: _openFlow,
                ),

                _HubSectionCard(
                  title: 'Utilities & Smart Meters',
                  categories: const [
                    'Electricity',
                    'LPG Gas',
                    'Prepaid Meter',
                  ],
                  onSelect: _openFlow,
                ),

                _HubSectionCard(
                  title: 'Transit, Cards & Pension',
                  categories: const [
                    'Fastag',
                    'NCMC Recharge',
                    'Credit Card',
                    'National Pension System',
                  ],
                  onSelect: _openFlow,
                ),

                const SizedBox(height: 18),
                const Center(
                  child: Text(
                    'Powered by Recharg · Bharat Connect',
                    style: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w600,
                      color: RechargColors.textMute,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _HeroCircleButton extends StatelessWidget {
  const _HeroCircleButton({required this.icon, required this.onTap});

  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 38,
        height: 38,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: RechargColors.surface2,
          border: Border.all(color: RechargColors.line),
        ),
        child: Icon(icon, color: RechargColors.text, size: 20),
      ),
    );
  }
}

class _HubSectionCard extends StatelessWidget {
  const _HubSectionCard({
    required this.title,
    required this.categories,
    required this.onSelect,
    this.showDot = false,
  });

  final String title;
  final List<String> categories;
  final ValueChanged<String> onSelect;
  final bool showDot;

  @override
  Widget build(BuildContext context) {
    final items = categories
        .map(
          (k) => kServiceCategories.firstWhere(
            (c) => c.key == k,
            orElse: () => kServiceCategories.first,
          ),
        )
        .toList();

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.fromLTRB(14, 16, 14, 6),
      decoration: BoxDecoration(
        color: RechargColors.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: RechargColors.line),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              if (showDot) ...[
                Container(
                  width: 7,
                  height: 7,
                  decoration: const BoxDecoration(
                    shape: BoxShape.circle,
                    color: RechargColors.crimson,
                  ),
                ),
                const SizedBox(width: 8),
              ],
              Text(
                title,
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w800,
                  color: RechargColors.text,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Wrap(
            spacing: 0,
            runSpacing: 14,
            children: items.map((cat) {
              return SizedBox(
                width: (MediaQuery.of(context).size.width - 62) / 4,
                child: GestureDetector(
                  onTap: () => onSelect(cat.key),
                  child: Column(
                    children: [
                      InkTileIcon(
                        icon: cat.icon,
                        size: 52,
                        iconSize: 22,
                        accentCrimson:
                            cat.key == 'Mobile Prepaid' ||
                            cat.key == 'Credit Card',
                      ),
                      const SizedBox(height: 7),
                      Text(
                        cat.shortLabel,
                        textAlign: TextAlign.center,
                        maxLines: 2,
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: RechargColors.textDim,
                          height: 1.25,
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 8),
        ],
      ),
    );
  }
}
