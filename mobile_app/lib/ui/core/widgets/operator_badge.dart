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

  static const Map<String, String> _assetByBillerId = {
    'BILAVAIRTEL001': 'assets/operators/airtel.png',
    'JIO000000NAT01': 'assets/operators/jio.png',
    'VI0000000NAT01': 'assets/operators/vi.png',
    'BSNL00000NAT01': 'assets/operators/bsnl.png',
    'DISH00000NAT01': 'assets/operators/dishtv.png',
    'TATAPLAY0NAT01': 'assets/operators/tataplay.png',
    'MSEB00000MAH01': 'assets/operators/msedcl.png',
    'HPCL00000NAT01': 'assets/operators/hpcl.png',
    'FAST00000NAT01': 'assets/operators/fastag.png',
    'HDFC00000NAT01': 'assets/operators/hdfc.png',
    'ZEE500000NAT01': 'assets/operators/zee5.png',
    'NCMC00000NAT01': 'assets/operators/dmrc.png',
    'PMTR00000NAT01': 'assets/operators/smart_meter.png',
    'NATI00027NATIS': 'assets/operators/nps.png',
  };

  /// Resolves the official bundled operator/biller logo asset path.
  static String? assetPathFor(String billerId, [String name = '']) {
    final direct = _assetByBillerId[billerId];
    if (direct != null) return direct;

    final upper = '$billerId $name'.toUpperCase();
    if (upper.contains('AIRTEL')) return 'assets/operators/airtel.png';
    if (upper.contains('JIO')) return 'assets/operators/jio.png';
    if (upper.contains('VI00') ||
        upper.contains('VODAFONE') ||
        upper.contains('VI ')) {
      return 'assets/operators/vi.png';
    }
    if (upper.contains('BSNL')) return 'assets/operators/bsnl.png';
    if (upper.contains('DISH')) return 'assets/operators/dishtv.png';
    if (upper.contains('TATA')) return 'assets/operators/tataplay.png';
    if (upper.contains('MSEDCL') ||
        upper.contains('MSEB') ||
        upper.contains('MAHAVITARAN')) {
      return 'assets/operators/msedcl.png';
    }
    if (upper.contains('HPCL') ||
        upper.contains('HP GAS') ||
        upper.contains('HINDUSTAN PETROLEUM')) {
      return 'assets/operators/hpcl.png';
    }
    if (upper.contains('FAST') || upper.contains('ICICI')) {
      return 'assets/operators/fastag.png';
    }
    if (upper.contains('HDFC')) return 'assets/operators/hdfc.png';
    if (upper.contains('ZEE')) return 'assets/operators/zee5.png';
    if (upper.contains('METRO') ||
        upper.contains('NCMC') ||
        upper.contains('DMRC')) {
      return 'assets/operators/dmrc.png';
    }
    if (upper.contains('PREPAID METER') ||
        upper.contains('SMART PREPAID') ||
        upper.contains('PMTR')) {
      return 'assets/operators/smart_meter.png';
    }
    if (upper.contains('NPS') || upper.contains('PENSION')) {
      return 'assets/operators/nps.png';
    }
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final asset = assetPathFor(billerId, name);
    if (asset != null) {
      return Container(
        width: size,
        height: size,
        padding: EdgeInsets.all(size * 0.10),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(size * 0.26),
          border: Border.all(
            color: const Color(0xFFE2E8F0),
            width: 1,
          ),
        ),
        child: Image.asset(
          asset,
          fit: BoxFit.contain,
          filterQuality: FilterQuality.medium,
        ),
      );
    }

    final clean = name.trim();
    final initials = clean.isEmpty
        ? 'BP'
        : clean.substring(0, clean.length >= 2 ? 2 : 1).toUpperCase();
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: const Color(0xFF111318),
        borderRadius: BorderRadius.circular(size * 0.26),
      ),
      alignment: Alignment.center,
      child: Text(
        initials,
        style: TextStyle(
          color: Colors.white,
          fontSize: size * 0.30,
          fontWeight: FontWeight.w900,
          letterSpacing: -0.3,
        ),
      ),
    );
  }
}
