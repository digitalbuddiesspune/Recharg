import 'package:flutter/material.dart';

class OperatorBadge extends StatelessWidget {
  const OperatorBadge({
    super.key,
    required this.billerId,
    required this.name,
    this.size = 40,
  });

  final String billerId;
  final String name;
  final double size;

  @override
  Widget build(BuildContext context) {
    final style = _styleFor(billerId, name);
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: style.bg,
        shape: BoxShape.circle,
        border: Border.all(
          color: style.bg.withValues(alpha: 0.25),
          width: 1,
        ),
      ),
      alignment: Alignment.center,
      child: Text(
        style.code,
        style: TextStyle(
          color: style.fg,
          fontSize: size * 0.30,
          fontWeight: FontWeight.w900,
          letterSpacing: -0.3,
        ),
      ),
    );
  }

  _OpStyle _styleFor(String id, String rawName) {
    final upper = '$id $rawName'.toUpperCase();
    if (upper.contains('AIRTEL')) {
      return const _OpStyle('airtel', Color(0xFFE40000), Colors.white);
    }
    if (upper.contains('JIO')) {
      return const _OpStyle('Jio', Color(0xFF0A2885), Colors.white);
    }
    if (upper.contains('VI00') || upper.contains('VODAFONE') || upper.contains('VI ')) {
      return const _OpStyle('Vi!', Color(0xFFEE2737), Colors.white);
    }
    if (upper.contains('BSNL')) {
      return const _OpStyle('BSNL', Color(0xFF005AA7), Colors.white);
    }
    if (upper.contains('TATA')) {
      return const _OpStyle('TATA', Color(0xFFD61F69), Colors.white);
    }
    if (upper.contains('DISH')) {
      return const _OpStyle('DISH', Color(0xFFF15A22), Colors.white);
    }
    if (upper.contains('MSEDCL')) {
      return const _OpStyle('MSEB', Color(0xFFEA580C), Colors.white);
    }
    if (upper.contains('HP')) {
      return const _OpStyle('HP', Color(0xFF003399), Colors.white);
    }
    if (upper.contains('ICICI')) {
      return const _OpStyle('FAST', Color(0xFFB02A30), Colors.white);
    }
    if (upper.contains('HDFC')) {
      return const _OpStyle('HDFC', Color(0xFF004C8F), Colors.white);
    }
    if (upper.contains('ZEE')) {
      return const _OpStyle('ZEE5', Color(0xFF18181B), Colors.white);
    }
    if (upper.contains('METRO') || upper.contains('NCMC')) {
      return const _OpStyle('DMRC', Color(0xFFC026D3), Colors.white);
    }
    if (upper.contains('NPS')) {
      return const _OpStyle('NPS', Color(0xFF0F766E), Colors.white);
    }
    final clean = rawName.trim();
    final initials = clean.isEmpty
        ? 'BP'
        : clean.substring(0, clean.length >= 2 ? 2 : 1).toUpperCase();
    return _OpStyle(initials, const Color(0xFF111318), Colors.white);
  }
}

class _OpStyle {
  const _OpStyle(this.code, this.bg, this.fg);
  final String code;
  final Color bg;
  final Color fg;
}
