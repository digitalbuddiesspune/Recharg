import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/theme.dart';

class _IdEntry {
  const _IdEntry(this.label, this.value, this.sub);
  final String label;
  final String value;
  final String sub;
}

class _DirectorEntry {
  const _DirectorEntry({
    required this.initials,
    required this.name,
    required this.role,
    required this.shares,
    required this.location,
    required this.phone,
    required this.panMasked,
    required this.aadhaarMasked,
  });

  final String initials;
  final String name;
  final String role;
  final String shares;
  final String location;
  final String phone;
  final String panMasked;
  final String aadhaarMasked;
}

const _statutoryIds = [
  _IdEntry('CIN', 'U62099MH2026PTC469447', 'MCA · Incorporated 16 Mar 2026'),
  _IdEntry('GSTIN', '27AAMCD5442Q1ZY', 'Regular · Issued 19 May 2026'),
  _IdEntry('Company PAN', 'AAMCD5442Q', 'Income Tax Dept. · e-PAN'),
  _IdEntry('Company TAN', 'MUMD37599C', 'Ref 88305929752950/TAN/NEW'),
  _IdEntry('Udyam (MSME)', 'UDYAM-MH-26-1141359', 'Micro Enterprise · 18 May 2026'),
];

const _directors = [
  _DirectorEntry(
    initials: 'PG',
    name: 'Prashant Dineshbhai Gilatar',
    role: 'Director & Co-Founder',
    shares: '5,000 Equity Shares (50%)',
    location: 'Surat, Gujarat – 395005',
    phone: '+91 93282 20017',
    panMasked: 'BWDPG****A',
    aadhaarMasked: 'XXXX XXXX 4355',
  ),
  _DirectorEntry(
    initials: 'PJ',
    name: 'Pinkeshkumar Jayeshbhai Jadawala',
    role: 'Director & Co-Founder',
    shares: '5,000 Equity Shares (50%)',
    location: 'Surat, Gujarat – 395005',
    phone: '+91 81601 81207',
    panMasked: 'AUMPJ****Q',
    aadhaarMasked: 'XXXX XXXX 1684',
  ),
];

const _moaObjects = [
  'Software development, web development, mobile application development & IT consultancy',
  'Network management, cybersecurity services & database management',
  'Online platforms, websites & e-commerce solutions development and maintenance',
  'IT infrastructure, cloud computing services & data storage solutions',
  'Media services: content creation, digital marketing, social media, video production & graphic design',
  'IT support and maintenance for individuals, firms, companies & institutions',
];

const _nicCodes = [
  ('46205', 'Wholesale of flowers and plants (NIC 46 / 4620 · Trading)'),
  ('46209', 'Wholesale of other agricultural raw materials n.e.c. (NIC 46 / 4620 · Trading)'),
  ('46301', 'Wholesale of fruits & vegetables (NIC 46 / 4630 · Trading)'),
];

const _aoaHighlights = [
  'Table F — Company Limited by Shares (Companies Act, 2013, 92 Articles)',
  'Share Capital & Rights (Art. 1–8), Lien & Calls (Art. 9–18), Transfer & Transmission (Art. 19–27)',
  'General Meetings, Quorum & Electronic Voting u/s 108 (Art. 42–59)',
  'Board of Directors, Committees, Common Seal & KMP Governance (Art. 60–79)',
  'Dividends, Accounts, Winding Up & Officer Indemnity (Art. 80–91)',
  'Executed on 14 Mar 2026 at Surat before witness Nidhi (ACA, Surat)',
];

const _verifiedDocs = [
  'Certificate of Incorporation (COI)',
  'e-PAN Card (Income Tax Dept.)',
  'TAN Allotment Letter (Form 49B)',
  'GST Registration (Form GST REG-06)',
  'Udyam MSME Registration Certificate',
  'e-MOA (Form INC-33 · Table A)',
  'e-AOA (Form INC-34 · Table F)',
  'Directors KYC Verification (2 Directors)',
];

/// Displays complete corporate, statutory, governance, and compliance details
/// of Dramivo Private Limited in Recharg's Red & Black 3D Ink theme.
class CompanyInfoScreen extends StatelessWidget {
  const CompanyInfoScreen({super.key});

  void _copy(BuildContext context, String label, String value) {
    Clipboard.setData(ClipboardData(text: value));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('$label copied: $value'),
        duration: const Duration(seconds: 2),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: RechargColors.bg,
      appBar: AppBar(
        backgroundColor: RechargColors.surface,
        title: const Text(
          'Company & Legal Info',
          style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 36),
        children: [
          // Metallic Dark Corporate Hero Card
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: RechargGradients.inkDeep,
              borderRadius: BorderRadius.circular(22),
              boxShadow: [
                BoxShadow(
                  color: RechargColors.inkDeep.withValues(alpha: 0.28),
                  blurRadius: 18,
                  offset: const Offset(0, 10),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      width: 44,
                      height: 44,
                      decoration: const BoxDecoration(
                        shape: BoxShape.circle,
                        color: RechargColors.crimson,
                      ),
                      child: const Icon(
                        Icons.apartment_rounded,
                        color: Colors.white,
                        size: 22,
                      ),
                    ),
                    const SizedBox(width: 12),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'DRAMIVO PRIVATE LIMITED',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 16.5,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 0.2,
                            ),
                          ),
                          SizedBox(height: 2),
                          Text(
                            'Private Limited Company · Limited by Shares',
                            style: TextStyle(
                              color: Colors.white70,
                              fontSize: 11.5,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                const Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    _HeroPill('MCA VERIFIED', crimson: true),
                    _HeroPill('GST REGULAR'),
                    _HeroPill('MSME MICRO'),
                    _HeroPill('INC. 16 MAR 2026'),
                  ],
                ),
                const SizedBox(height: 14),
                Divider(
                  color: Colors.white.withValues(alpha: 0.14),
                  height: 1,
                ),
                const SizedBox(height: 12),
                const Row(
                  children: [
                    Expanded(
                      child: _HeroStat('Authorized Capital', '₹1,00,000'),
                    ),
                    Expanded(
                      child: _HeroStat('Equity Shares', '10,000 × ₹10'),
                    ),
                    Expanded(
                      child: _HeroStat('Team Size', '5 Members'),
                    ),
                  ],
                ),
              ],
            ),
          ),

          // 1. Statutory & Tax Registrations
          const SizedBox(height: 18),
          const _SectionHeader('Statutory & Tax Registrations'),
          _CardShell(
            child: Column(
              children: [
                for (var i = 0; i < _statutoryIds.length; i++) ...[
                  if (i > 0) const Divider(height: 1, indent: 14, endIndent: 14),
                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 11,
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                _statutoryIds[i].label,
                                style: const TextStyle(
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w700,
                                  color: RechargColors.textMute,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                _statutoryIds[i].value,
                                style: const TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w800,
                                  fontFamily: 'monospace',
                                  color: RechargColors.text,
                                ),
                              ),
                              Text(
                                _statutoryIds[i].sub,
                                style: const TextStyle(
                                  fontSize: 11,
                                  color: RechargColors.textDim,
                                ),
                              ),
                            ],
                          ),
                        ),
                        IconButton(
                          tooltip: 'Copy ${_statutoryIds[i].label}',
                          onPressed: () => _copy(
                            context,
                            _statutoryIds[i].label,
                            _statutoryIds[i].value,
                          ),
                          icon: const Icon(
                            Icons.copy_rounded,
                            size: 17,
                            color: RechargColors.crimson,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),

          // 2. Registered & Operational Addresses + Contacts
          const SizedBox(height: 18),
          const _SectionHeader('Registered Offices & Contact'),
          _CardShell(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const _AddressBlock(
                  badge: 'REGISTERED OFFICE (ROC & GST)',
                  address:
                      'Unit No. A-203 & 204, Kotia Nirman Commercial Premises Co-op Society Ltd, New Link Road, Andheri West, Mumbai Suburban, Mumbai – 400053, Maharashtra, India',
                ),
                const Divider(height: 22),
                const _AddressBlock(
                  badge: 'OPERATIONAL UNIT (UDYAM / MSME)',
                  address:
                      'JQ3R+7X5, Kalewadi, Rahatani Road, Near Vimal Garden, Pimpri-Chinchwad, Pune – 411017, Maharashtra, India',
                ),
                const Divider(height: 22),
                const _KeyValRow('Primary Email', 'livexapvtltd@gmail.com'),
                const _KeyValRow('Office Phone (TAN)', '+91 70966 11156'),
                const _KeyValRow('Enterprise Mobile', '+91 93282 20017'),
                const _KeyValRow('Business Commencement', '01 May 2026'),
                const _KeyValRow('ROC Jurisdiction', 'ROC Mumbai · CRC Manesar'),
                const _KeyValRow('DIC / MSME-DFO', 'Pune / Mumbai (Maharashtra)'),
              ],
            ),
          ),

          // 3. Board of Directors & Shareholding
          const SizedBox(height: 18),
          const _SectionHeader('Board of Directors & Shareholding'),
          ..._directors.map(
            (d) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: _CardShell(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 42,
                          height: 42,
                          decoration: const BoxDecoration(
                            shape: BoxShape.circle,
                            gradient: RechargGradients.inkPill,
                          ),
                          alignment: Alignment.center,
                          child: Text(
                            d.initials,
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 14,
                              fontWeight: FontWeight.w900,
                            ),
                          ),
                        ),
                        const SizedBox(width: 11),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                d.name,
                                style: const TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w800,
                                  color: RechargColors.text,
                                ),
                              ),
                              Text(
                                '${d.role} · ${d.shares}',
                                style: const TextStyle(
                                  fontSize: 11.5,
                                  color: RechargColors.crimson,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    _KeyValRow('Resident Location', d.location),
                    _KeyValRow('Contact', d.phone),
                    _KeyValRow('PAN (Masked)', d.panMasked, mono: true),
                    _KeyValRow('Aadhaar (Masked)', d.aadhaarMasked, mono: true),
                  ],
                ),
              ),
            ),
          ),

          // 4. Business Objects (e-MOA Form INC-33)
          const SizedBox(height: 8),
          const _SectionHeader('Business Objects (e-MOA · Form INC-33)'),
          _CardShell(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 5,
                  ),
                  decoration: BoxDecoration(
                    color: RechargColors.crimsonTint,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: RechargColors.crimsonBorder),
                  ),
                  child: const Text(
                    'Primary Activity: Other Information Technology & Computer Service Activities n.e.c.',
                    style: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: RechargColors.crimsonDark,
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                ..._moaObjects.map(
                  (obj) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Padding(
                          padding: EdgeInsets.only(top: 3),
                          child: Icon(
                            Icons.check_circle_rounded,
                            size: 15,
                            color: RechargColors.crimson,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            obj,
                            style: const TextStyle(
                              fontSize: 12.5,
                              color: RechargColors.textDim,
                              height: 1.4,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),

          // 5. Banking & MSME Classification
          const SizedBox(height: 18),
          const _SectionHeader('Banking & MSME Classification'),
          _CardShell(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const _KeyValRow('Bank Name', 'State Bank of India (SBI)'),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'IFSC Code',
                      style: TextStyle(
                        fontSize: 12,
                        color: RechargColors.textMute,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    Row(
                      children: [
                        const Text(
                          'SBIN0008369',
                          style: TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w800,
                            fontFamily: 'monospace',
                          ),
                        ),
                        IconButton(
                          visualDensity: VisualDensity.compact,
                          onPressed: () =>
                              _copy(context, 'IFSC', 'SBIN0008369'),
                          icon: const Icon(
                            Icons.copy_rounded,
                            size: 15,
                            color: RechargColors.crimson,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
                const _KeyValRow('Account No. (Masked)', 'XXXXXXX0388', mono: true),
                const _KeyValRow('MSME Category', 'Micro Enterprise (FY 2026–27)'),
                const _KeyValRow('Major Activity (Udyam)', 'Trading (PSL)'),
                const _KeyValRow('IEC Status', 'Inactive'),
                const Divider(height: 20),
                const Text(
                  'Registered NIC Codes',
                  style: TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w800,
                    color: RechargColors.text,
                  ),
                ),
                const SizedBox(height: 8),
                ..._nicCodes.map(
                  (n) => Padding(
                    padding: const EdgeInsets.only(bottom: 6),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 7,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: RechargColors.surface2,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            n.$1,
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w800,
                              fontFamily: 'monospace',
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            n.$2,
                            style: const TextStyle(
                              fontSize: 12,
                              color: RechargColors.textDim,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),

          // 6. Governance (e-AOA Form INC-34) & Verified Documents
          const SizedBox(height: 18),
          const _SectionHeader('Governance (e-AOA) & Verified Documents'),
          _CardShell(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ..._aoaHighlights.map(
                  (line) => Padding(
                    padding: const EdgeInsets.only(bottom: 7),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          '• ',
                          style: TextStyle(
                            color: RechargColors.crimson,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                        Expanded(
                          child: Text(
                            line,
                            style: const TextStyle(
                              fontSize: 12,
                              color: RechargColors.textDim,
                              height: 1.4,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const Divider(height: 20),
                const Text(
                  'Verified Compliance Documents on File',
                  style: TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w800,
                    color: RechargColors.text,
                  ),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: _verifiedDocs
                      .map(
                        (doc) => Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 9,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: RechargColors.successBg,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: RechargColors.success.withValues(alpha: 0.3),
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(
                                Icons.verified_rounded,
                                size: 13,
                                color: RechargColors.success,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                doc,
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: RechargColors.success,
                                ),
                              ),
                            ],
                          ),
                        ),
                      )
                      .toList(),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  const _SectionHeader(this.title);
  final String title;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8, left: 2),
      child: Row(
        children: [
          Container(
            width: 4,
            height: 16,
            decoration: BoxDecoration(
              gradient: RechargGradients.accentRail,
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(width: 8),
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
    );
  }
}

class _CardShell extends StatelessWidget {
  const _CardShell({required this.child, this.padding});

  final Widget child;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: RechargColors.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: RechargColors.line),
      ),
      child: child,
    );
  }
}

class _HeroPill extends StatelessWidget {
  const _HeroPill(this.label, {this.crimson = false});

  final String label;
  final bool crimson;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: crimson
            ? RechargColors.crimson
            : Colors.white.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        label,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 9.5,
          fontWeight: FontWeight.w800,
          letterSpacing: 0.5,
        ),
      ),
    );
  }
}

class _HeroStat extends StatelessWidget {
  const _HeroStat(this.label, this.value);

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(color: Colors.white60, fontSize: 10.5),
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 13.5,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }
}

class _AddressBlock extends StatelessWidget {
  const _AddressBlock({required this.badge, required this.address});

  final String badge;
  final String address;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          badge,
          style: const TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w800,
            color: RechargColors.crimson,
            letterSpacing: 0.8,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          address,
          style: const TextStyle(
            fontSize: 12.5,
            color: RechargColors.text,
            height: 1.45,
          ),
        ),
      ],
    );
  }
}

class _KeyValRow extends StatelessWidget {
  const _KeyValRow(this.label, this.value, {this.mono = false});

  final String label;
  final String value;
  final bool mono;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              color: RechargColors.textMute,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(width: 12),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: RechargColors.text,
                fontFamily: mono ? 'monospace' : null,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
