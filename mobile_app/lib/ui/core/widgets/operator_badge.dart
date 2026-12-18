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
    'AIRTBB000NAT01': 'assets/operators/airtel.png',
    'JIO000000NAT01': 'assets/operators/jio.png',
    'JIOPOST00NAT01': 'assets/operators/jio.png',
    'VI0000000NAT01': 'assets/operators/vi.png',
    'BSNL00000NAT01': 'assets/operators/bsnl.png',
    'BSNLLL000NAT01': 'assets/operators/bsnl.png',
    'DISH00000NAT01': 'assets/operators/dishtv.png',
    'TATAPLAY0NAT01': 'assets/operators/tataplay.png',
    'EVCH00000NAT01': 'assets/operators/tata_power_ev.png',
    'MSEB00000MAH01': 'assets/operators/msedcl.png',
    'HPCL00000NAT01': 'assets/operators/hpcl.png',
    'FLET00000NAT01': 'assets/operators/hpcl.png',
    'FAST00000NAT01': 'assets/operators/fastag.png',
    'HDFC00000NAT01': 'assets/operators/hdfc.png',
    'HDFCLN000NAT01': 'assets/operators/hdfc.png',
    'ZEE500000NAT01': 'assets/operators/zee5.png',
    'NCMC00000NAT01': 'assets/operators/dmrc.png',
    'PMTR00000NAT01': 'assets/operators/smart_meter.png',
    'NATI00027NATIS': 'assets/operators/nps.png',
    'AGNT00000NAT01': 'assets/operators/agent_collect.png',
    'HATHCTV00NAT01': 'assets/operators/hathway.png',
    'CLUB00000NAT01': 'assets/operators/clubs.png',
    'ECHL00000NAT01': 'assets/operators/echallan.png',
    'EDUC00000NAT01': 'assets/operators/education.png',
    'MGLG00000MAH01': 'assets/operators/mgl.png',
    'DONA00000NAT01': 'assets/operators/donation.png',
    'FORX00000NAT01': 'assets/operators/forex.png',
    'HSOC00000NAT01': 'assets/operators/nobrokerhood.png',
    'LICI00000NAT01': 'assets/operators/lic.png',
    'MCGM00000MAH01': 'assets/operators/bmc.png',
    'PMCT00000MAH01': 'assets/operators/pmc.png',
    'RENT00000NAT01': 'assets/operators/rental.png',
    'DJBW00000DEL01': 'assets/operators/djb.png',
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
    if (upper.contains('TATA POWER') ||
        upper.contains('EZ CHARGE') ||
        upper.contains('EVCH')) {
      return 'assets/operators/tata_power_ev.png';
    }
    if (upper.contains('TATA')) return 'assets/operators/tataplay.png';
    if (upper.contains('MSEDCL') ||
        upper.contains('MSEB') ||
        upper.contains('MAHAVITARAN')) {
      return 'assets/operators/msedcl.png';
    }
    if (upper.contains('HPCL') ||
        upper.contains('HP GAS') ||
        upper.contains('HINDUSTAN PETROLEUM') ||
        upper.contains('DRIVETRACK') ||
        upper.contains('FLEET')) {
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
    if (upper.contains('AGENT')) return 'assets/operators/agent_collect.png';
    if (upper.contains('HATHWAY')) return 'assets/operators/hathway.png';
    if (upper.contains('CLUB')) return 'assets/operators/clubs.png';
    if (upper.contains('CHALLAN') || upper.contains('ECHL')) {
      return 'assets/operators/echallan.png';
    }
    if (upper.contains('EDUCATION') || upper.contains('EDUC')) {
      return 'assets/operators/education.png';
    }
    if (upper.contains('MAHANAGAR') || upper.contains('MGLG')) {
      return 'assets/operators/mgl.png';
    }
    if (upper.contains('DONATION') || upper.contains('RELIEF')) {
      return 'assets/operators/donation.png';
    }
    if (upper.contains('FOREX') || upper.contains('FORX')) {
      return 'assets/operators/forex.png';
    }
    if (upper.contains('SOCIETY') ||
        upper.contains('NOBROKERHOOD') ||
        upper.contains('HSOC')) {
      return 'assets/operators/nobrokerhood.png';
    }
    if (upper.contains('LIC') || upper.contains('INSURANCE')) {
      return 'assets/operators/lic.png';
    }
    if (upper.contains('BMC') || upper.contains('MCGM')) {
      return 'assets/operators/bmc.png';
    }
    if (upper.contains('PUNE MUNICIPAL') || upper.contains('PMCT')) {
      return 'assets/operators/pmc.png';
    }
    if (upper.contains('RENT')) return 'assets/operators/rental.png';
    if (upper.contains('DELHI JAL') || upper.contains('DJB')) {
      return 'assets/operators/djb.png';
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
