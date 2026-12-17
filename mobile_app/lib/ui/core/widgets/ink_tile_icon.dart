import 'package:flutter/material.dart';
import '../theme.dart';

/// Mirrors DadapayApp's glossy 3D `NavyIcon` in Recharg's black & crimson theme.
class InkTileIcon extends StatelessWidget {
  const InkTileIcon({
    super.key,
    this.icon,
    this.customChild,
    this.size = 56,
    this.iconSize = 23,
    this.accentCrimson = false,
    this.lightSurface = false,
  }) : assert(icon != null || customChild != null);

  final IconData? icon;
  final Widget? customChild;
  final double size;
  final double iconSize;
  final bool accentCrimson;
  final bool lightSurface;

  @override
  Widget build(BuildContext context) {
    if (lightSurface) {
      return Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: Colors.white,
          border: Border.all(color: RechargColors.line, width: 1.5),
          boxShadow: [
            BoxShadow(
              color: RechargColors.ink.withValues(alpha: 0.10),
              blurRadius: 12,
              offset: const Offset(0, 5),
            ),
          ],
        ),
        child: customChild ?? Icon(icon, size: iconSize, color: RechargColors.ink),
      );
    }

    final gradient = accentCrimson
        ? RechargGradients.crimsonPill
        : RechargGradients.inkPill;

    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        boxShadow: [
          BoxShadow(
            color: (accentCrimson ? RechargColors.crimson : RechargColors.ink)
                .withValues(alpha: 0.24),
            blurRadius: 12,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: ClipOval(
        child: Container(
          decoration: BoxDecoration(gradient: gradient),
          child: Stack(
            alignment: Alignment.center,
            children: [
              // Top specular gloss sheen (gives the 3D domed feel)
              Positioned(
                top: 0,
                left: 0,
                right: 0,
                height: size * 0.52,
                child: DecoratedBox(
                  decoration: BoxDecoration(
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
              customChild ?? Icon(icon, size: iconSize, color: Colors.white),
            ],
          ),
        ),
      ),
    );
  }
}
