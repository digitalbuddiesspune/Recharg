import 'dart:io' show Platform;

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

AudioPlayer? _mogoPlayer;

/// Plays the official NPCI Bharat Connect MOGO sonic branding clip
/// (`assets/audio/bharat_connect_mogo.wav`) at the moment the B Assured mark
/// appears on the successful bill payment screen.
Future<void> playBharatConnectMogoSound() async {
  try {
    if (!kIsWeb && Platform.environment.containsKey('FLUTTER_TEST')) {
      return;
    }
    _mogoPlayer ??= AudioPlayer();
    await _mogoPlayer!.setReleaseMode(ReleaseMode.stop);
    await _mogoPlayer!.stop();
    await _mogoPlayer!.play(AssetSource('audio/bharat_connect_mogo.wav'));
  } catch (_) {
    // Ignore audio channel failures cleanly on unsupported devices/emulators
  }
}

/// Stage 1: Official Bharat Connect "B" Mnemonic for channel entry points
/// (Bill Payments / Pay Bills / Bill Pay).
class BMnemonicMark extends StatelessWidget {
  const BMnemonicMark({
    super.key,
    this.reverse = false,
    this.height = 22,
  });

  final bool reverse;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SvgPicture.asset(
      reverse
          ? 'assets/brand/b_mnemonic_reverse.svg'
          : 'assets/brand/b_mnemonic.svg',
      height: height,
      fit: BoxFit.contain,
      semanticsLabel: 'Bharat Connect',
    );
  }
}

/// Stage 2: Official Bharat Connect Horizontal Logo (mandatory top-right on
/// Biller Selection, Bill Fetch, Bill Payment, Transaction Query, and
/// Complaint Raise & Status screens).
class BharatConnectLogoMark extends StatelessWidget {
  const BharatConnectLogoMark({
    super.key,
    this.reverse = false,
    this.height = 28,
  });

  final bool reverse;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SvgPicture.asset(
      reverse
          ? 'assets/brand/bharat_connect_reverse.svg'
          : 'assets/brand/bharat_connect_primary.svg',
      height: height,
      fit: BoxFit.contain,
      semanticsLabel: 'Bharat Connect',
    );
  }
}

/// Stage 3: Official Bharat Connect "B Assured" Logo (mandatory on white
/// background on payment confirmation & digital/paper receipts).
class BAssuredLogoMark extends StatelessWidget {
  const BAssuredLogoMark({
    super.key,
    this.reverse = false,
    this.height = 40,
  });

  final bool reverse;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SvgPicture.asset(
      reverse
          ? 'assets/brand/b_assured_reverse.svg'
          : 'assets/brand/b_assured.svg',
      height: height,
      fit: BoxFit.contain,
      semanticsLabel: 'B Assured',
    );
  }
}
