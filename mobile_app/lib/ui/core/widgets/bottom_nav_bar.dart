import 'package:flutter/material.dart';
import '../theme.dart';

class RechargNavItem {
  const RechargNavItem({required this.icon, required this.label});
  final IconData icon;
  final String label;
}

/// Mirrors DadapayApp's floating 3D rounded BottomTabBar with glossy active pill
/// and socketed center FAB — styled in Recharg crimson & jet black.
class RechargBottomNavBar extends StatelessWidget {
  const RechargBottomNavBar({
    super.key,
    required this.currentIndex,
    required this.onTap,
    required this.onCenterTap,
  });

  final int currentIndex;
  final ValueChanged<int> onTap;
  final VoidCallback onCenterTap;

  static const _items = [
    RechargNavItem(icon: Icons.home_rounded, label: 'Home'),
    RechargNavItem(icon: Icons.receipt_long_rounded, label: 'History'),
    RechargNavItem(icon: Icons.account_balance_wallet_rounded, label: 'Wallet'),
    RechargNavItem(icon: Icons.person_rounded, label: 'Account'),
  ];

  @override
  Widget build(BuildContext context) {
    final bottomInset = MediaQuery.of(context).padding.bottom;

    return Padding(
      padding: EdgeInsets.fromLTRB(
        12,
        4,
        12,
        (bottomInset > 6 ? bottomInset : 6) + 6,
      ),
      child: SizedBox(
        height: 86,
        child: Stack(
          clipBehavior: Clip.none,
          alignment: Alignment.bottomCenter,
          children: [
            // Floating rounded bar
            Container(
              height: 72,
              padding: const EdgeInsets.fromLTRB(6, 8, 6, 8),
              decoration: BoxDecoration(
                gradient: RechargGradients.paper,
                borderRadius: BorderRadius.circular(28),
                border: Border.all(color: RechargColors.line, width: 0.8),
                boxShadow: [
                  BoxShadow(
                    color: RechargColors.ink.withValues(alpha: 0.14),
                    blurRadius: 20,
                    offset: const Offset(0, 6),
                  ),
                ],
              ),
              child: Row(
                children: [
                  Expanded(child: _buildTab(0)),
                  Expanded(child: _buildTab(1)),
                  const SizedBox(width: 74),
                  Expanded(child: _buildTab(2)),
                  Expanded(child: _buildTab(3)),
                ],
              ),
            ),

            // White cradle bulge behind the center FAB
            Positioned(
              top: 4,
              child: Container(
                width: 80,
                height: 44,
                decoration: BoxDecoration(
                  color: RechargColors.surface,
                  borderRadius: const BorderRadius.vertical(
                    top: Radius.circular(40),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: RechargColors.ink.withValues(alpha: 0.06),
                      blurRadius: 6,
                      offset: const Offset(0, -2),
                    ),
                  ],
                ),
              ),
            ),

            // Center glossy crimson-to-black socketed FAB
            Positioned(
              top: -8,
              child: GestureDetector(
                onTap: onCenterTap,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 62,
                      height: 62,
                      padding: const EdgeInsets.all(4),
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: RechargColors.surface,
                        boxShadow: [
                          BoxShadow(
                            color: RechargColors.crimson.withValues(alpha: 0.34),
                            blurRadius: 16,
                            offset: const Offset(0, 8),
                          ),
                        ],
                      ),
                      child: ClipOval(
                        child: Container(
                          decoration: const BoxDecoration(
                            gradient: RechargGradients.crimsonPill,
                          ),
                          child: Stack(
                            alignment: Alignment.center,
                            children: [
                              Positioned(
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 32,
                                child: DecoratedBox(
                                  decoration: BoxDecoration(
                                    gradient: LinearGradient(
                                      begin: Alignment.topCenter,
                                      end: Alignment.bottomCenter,
                                      colors: [
                                        Colors.white.withValues(alpha: 0.35),
                                        Colors.white.withValues(alpha: 0.0),
                                      ],
                                    ),
                                  ),
                                ),
                              ),
                              const Icon(
                                Icons.bolt_rounded,
                                color: Colors.white,
                                size: 28,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Pay',
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        color: RechargColors.text,
                        letterSpacing: 0.2,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTab(int index) {
    final item = _items[index];
    final focused = currentIndex == index;

    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: () => onTap(index),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (focused)
            Container(
              height: 31,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              decoration: BoxDecoration(
                gradient: RechargGradients.inkPill,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: RechargColors.ink.withValues(alpha: 0.26),
                    blurRadius: 9,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Positioned(
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 16,
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        borderRadius: const BorderRadius.vertical(
                          top: Radius.circular(16),
                        ),
                        gradient: LinearGradient(
                          begin: Alignment.topCenter,
                          end: Alignment.bottomCenter,
                          colors: [
                            Colors.white.withValues(alpha: 0.28),
                            Colors.white.withValues(alpha: 0.0),
                          ],
                        ),
                      ),
                    ),
                  ),
                  Icon(item.icon, size: 18, color: Colors.white),
                ],
              ),
            )
          else
            SizedBox(
              height: 31,
              child: Center(
                child: Icon(
                  item.icon,
                  size: 21,
                  color: RechargColors.textMute,
                ),
              ),
            ),
          const SizedBox(height: 4),
          Text(
            item.label,
            style: TextStyle(
              fontSize: 11,
              fontWeight: focused ? FontWeight.w800 : FontWeight.w600,
              color: focused ? RechargColors.text : RechargColors.textMute,
              letterSpacing: 0.2,
            ),
          ),
        ],
      ),
    );
  }
}
