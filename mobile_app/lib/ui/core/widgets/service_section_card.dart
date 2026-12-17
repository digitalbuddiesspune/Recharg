import 'package:flutter/material.dart';
import '../theme.dart';
import 'ink_tile_icon.dart';

class ServiceTileData {
  const ServiceTileData({
    this.icon,
    this.customChild,
    required this.label,
    required this.onTap,
    this.accentCrimson = false,
    this.lightSurface = false,
  }) : assert(icon != null || customChild != null);

  final IconData? icon;
  final Widget? customChild;
  final String label;
  final VoidCallback onTap;
  final bool accentCrimson;
  final bool lightSurface;
}

/// Mirrors DadapayApp's `ServiceSection` card:
/// White elevated card, crimson-to-black vertical accent bar, 4-col glossy 3D
/// icon grid, and bottom grey promo strip with solid "More ›" pill.
class ServiceSectionCard extends StatelessWidget {
  const ServiceSectionCard({
    super.key,
    required this.title,
    required this.items,
    required this.promoText,
    required this.promoIcon,
    required this.onMore,
    this.titleTrailing,
  });

  final String title;
  final List<ServiceTileData> items;
  final String promoText;
  final IconData promoIcon;
  final VoidCallback onMore;
  final Widget? titleTrailing;

  @override
  Widget build(BuildContext context) {
    return Container(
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
          // Title with crimson-black vertical accent bar
          Row(
            children: [
              Container(
                width: 4,
                height: 19,
                decoration: BoxDecoration(
                  gradient: RechargGradients.accentRail,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  title,
                  style: const TextStyle(
                    fontSize: 16.5,
                    fontWeight: FontWeight.w800,
                    color: RechargColors.text,
                    letterSpacing: 0.1,
                  ),
                ),
              ),
              ?titleTrailing,
            ],
          ),
          const SizedBox(height: 16),

          // 4-column glossy 3D icon grid
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: items.map((item) {
              return Expanded(
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: item.onTap,
                  child: Column(
                    children: [
                      InkTileIcon(
                        icon: item.icon,
                        customChild: item.customChild,
                        size: 56,
                        iconSize: 24,
                        accentCrimson: item.accentCrimson,
                        lightSurface: item.lightSurface,
                      ),
                      const SizedBox(height: 8),
                      Text(
                        item.label,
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
          ),

          const SizedBox(height: 16),

          // Bottom promo strip with "More ›" pill
          GestureDetector(
            onTap: onMore,
            child: Container(
              padding: const EdgeInsets.fromLTRB(12, 6, 6, 6),
              decoration: BoxDecoration(
                color: RechargColors.surface2,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Row(
                children: [
                  Icon(promoIcon, size: 17, color: RechargColors.crimson),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      promoText,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        color: RechargColors.text,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 11,
                      vertical: 7,
                    ),
                    decoration: BoxDecoration(
                      color: RechargColors.ink,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          'More',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        SizedBox(width: 2),
                        Icon(
                          Icons.chevron_right_rounded,
                          size: 14,
                          color: Colors.white,
                        ),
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
  }
}
