import 'package:flutter/material.dart';

/// Recharg Red & Black 3D Ink Design System
/// Mirrors the DadapayApp Consumer UI geometry (elevated cards, glossy 3D tiles,
/// metallic dark hero, floating bottom nav) styled in Recharg's crimson (#E40000)
/// and jet-black (#111318) brand palette.
class RechargColors {
  const RechargColors._();

  static const Color bg = Color(0xFFF4F6FB);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surface2 = Color(0xFFF1F2F5);
  static const Color surface3 = Color(0xFFE7E9EE);
  static const Color line = Color(0xFFE6E9F0);

  static const Color text = Color(0xFF111318);
  static const Color textDim = Color(0xFF5C5F6A);
  static const Color textMute = Color(0xFF8E93A0);

  // Recharg Crimson + Black identity
  static const Color crimson = Color(0xFFE40000);
  static const Color crimsonDark = Color(0xFFB30000);
  static const Color crimsonDeep = Color(0xFF7D0000);
  static const Color crimsonTint = Color(0xFFFEF2F2);
  static const Color crimsonBorder = Color(0xFFFECACA);

  static const Color ink = Color(0xFF111318);
  static const Color inkLight = Color(0xFF282B36);
  static const Color inkDeep = Color(0xFF07080B);

  static const Color success = Color(0xFF16A34A);
  static const Color successBg = Color(0xFFECFDF5);
  static const Color warn = Color(0xFFD97706);
  static const Color warnBg = Color(0xFFFFFBEB);
  static const Color danger = Color(0xFFDC2626);
  static const Color dangerBg = Color(0xFFFEF2F2);
  static const Color gold = Color(0xFFFFCF3F);
  static const Color chipGold = Color(0xFFCABD8F);
}

class RechargGradients {
  const RechargGradients._();

  static const LinearGradient inkDeep = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF1F212A), Color(0xFF101218), Color(0xFF07080B)],
  );

  static const LinearGradient crimsonHero = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF181920), Color(0xFF6B0000), Color(0xFFE40000)],
  );

  static const LinearGradient crimsonPill = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFFF21A1A), Color(0xFFC80000)],
  );

  static const LinearGradient inkPill = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFF2C2F3A), Color(0xFF111318)],
  );

  static const LinearGradient accentRail = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFFE40000), Color(0xFF111318)],
  );

  static const LinearGradient paper = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFFFFFFFF), Color(0xFFF8F9FC)],
  );

  static const LinearGradient offerCrimson = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFE40000), Color(0xFF990000)],
  );

  static const LinearGradient offerBlack = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF262934), Color(0xFF0C0D12)],
  );

  static const LinearGradient offerHybrid = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF1A1B22), Color(0xFF7D0000)],
  );
}

class RechargTheme {
  const RechargTheme._();

  static ThemeData build() {
    final scheme = ColorScheme.fromSeed(
      seedColor: RechargColors.crimson,
      primary: RechargColors.crimson,
      secondary: RechargColors.ink,
      surface: RechargColors.surface,
      brightness: Brightness.light,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: RechargColors.bg,
      appBarTheme: const AppBarTheme(
        backgroundColor: RechargColors.bg,
        foregroundColor: RechargColors.text,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: RechargColors.surface,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 14,
          vertical: 12,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: RechargColors.line),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: RechargColors.line),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(
            color: RechargColors.crimson,
            width: 1.5,
          ),
        ),
        hintStyle: const TextStyle(
          color: RechargColors.textMute,
          fontSize: 13.5,
        ),
      ),
      dividerColor: RechargColors.line,
    );
  }
}
