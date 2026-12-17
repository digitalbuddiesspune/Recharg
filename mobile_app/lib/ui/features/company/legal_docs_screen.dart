import 'package:flutter/material.dart';
import '../../core/theme.dart';

class _LegalSection {
  const _LegalSection(this.title, this.points);
  final String title;
  final List<String> points;
}

class _LegalDoc {
  const _LegalDoc({
    required this.tabLabel,
    required this.eyebrow,
    required this.title,
    required this.subtitle,
    required this.sections,
  });

  final String tabLabel;
  final String eyebrow;
  final String title;
  final String subtitle;
  final List<_LegalSection> sections;
}

const _docs = [
  _LegalDoc(
    tabLabel: 'Privacy',
    eyebrow: 'DATA PROTECTION · DPDP ACT 2023',
    title: 'Privacy Policy',
    subtitle:
        'How Dramivo Private Limited collects, uses, and protects your data on Recharg.',
    sections: [
      _LegalSection('1. Data Fiduciary & Scope', [
        'Dramivo Private Limited (CIN: U62099MH2026PTC469447) operates Recharg in compliance with the IT Act, 2000, IT SPDI Rules, 2011, and the Digital Personal Data Protection (DPDP) Act, 2023.',
      ]),
      _LegalSection('2. Information We Collect', [
        'Service & Biller Details: 10-digit mobile numbers, circle, DTH subscriber IDs, consumer numbers, vehicle FASTag IDs, and card last-4 digits.',
        'Receipt & Transaction Metadata: Name, mobile/email for B-Assured receipts, BBPS transaction reference IDs, payment mode, and timestamps.',
        'Device & Security Logs: IP address and channel metadata required by NPCI Bharat Connect (BBPS) security rules.',
      ]),
      _LegalSection('3. What We Never Store', [
        'Recharg never asks for or stores UPI PINs, ATM PINs, net-banking passwords, OTPs, full card numbers, or CVV codes.',
      ]),
      _LegalSection('4. Sharing, Security & Rights', [
        'We never sell your data. Information is shared strictly with NPCI Bharat Connect / BBPOU partners, your chosen biller, operator lookup services, or authorities as mandated by law.',
        'Protected with HTTPS/TLS transport encryption and AES-128-CBC BBPS payload encryption.',
        'For access, correction, or deletion inquiries email livexapvtltd@gmail.com.',
      ]),
    ],
  ),
  _LegalDoc(
    tabLabel: 'Terms',
    eyebrow: 'PLATFORM TERMS OF USE',
    title: 'Terms & Conditions',
    subtitle:
        'Legal terms governing your use of Recharg services operated by Dramivo Private Limited.',
    sections: [
      _LegalSection('1. Acceptance & Eligibility', [
        'By using Recharg, you confirm you are 18+ years old and agree to comply with these Terms and all applicable NPCI Bharat Connect (BBPS) guidelines.',
        'Registered Office: Unit No. A-203 & 204, Kotia Nirman Commercial Premises Co-op Society Ltd, New Link Road, Andheri West, Mumbai – 400053, Maharashtra.',
      ]),
      _LegalSection('2. User Responsibilities', [
        'Verify your mobile number, auto-detected operator/circle (especially for MNP ported numbers), consumer ID, and amount before authorizing payment.',
        'Do not misuse the platform for fraudulent, unlawful, or automated scraping activities.',
      ]),
      _LegalSection('3. Convenience Fees & Payment Rules', [
        'Where NBBL CCF1 convenience fees + 18% GST apply, the exact breakdown is shown before checkout.',
        'Credit Card bill payments restrict funding via Credit Card or Wallet per NPCI BBPS circulars.',
      ]),
      _LegalSection('4. Liability & Governing Law', [
        'Aggregate liability for any disputed order shall not exceed the transaction amount paid.',
        'Governed by the laws of India with exclusive jurisdiction of courts in Mumbai, Maharashtra.',
      ]),
    ],
  ),
  _LegalDoc(
    tabLabel: 'Refunds',
    eyebrow: 'REVERSALS & RBI TAT',
    title: 'Refund & Cancellation Policy',
    subtitle:
        'Timelines and rules for failed orders, auto-reversals, and BBPS disputes.',
    sections: [
      _LegalSection('1. Completed Transactions', [
        'Once a recharge or bill payment is confirmed as SUCCESS by the operator or biller, it is final and cannot be cancelled or refunded.',
      ]),
      _LegalSection('2. Failed / Timed-Out Orders', [
        'If your account is debited on a failed order (FAILURE), an automatic refund is initiated immediately.',
        'Wallet refunds credit within minutes; UPI / Debit / Credit Card refunds settle within 3–7 business days per bank & RBI TAT norms.',
      ]),
      _LegalSection('3. Pending (AWAITED) Orders', [
        'Pending orders reconcile automatically via BBPS status checks and push notifications within 24–48 hours (either settling as SUCCESS or triggering an auto-refund).',
      ]),
      _LegalSection('4. Incorrect Number or Duplicate Debit', [
        'Recharges sent to a wrong number entered by the user cannot be reversed once settled. For duplicate debits or unadjusted bills, raise a BBPS Complaint from Help & Support.',
      ]),
    ],
  ),
  _LegalDoc(
    tabLabel: 'Grievance',
    eyebrow: 'NPCI BBPS CMS & ESCALATION',
    title: 'Grievance Redressal Policy',
    subtitle:
        'Multi-tier complaint resolution aligned with NPCI Bharat Connect & RBI norms.',
    sections: [
      _LegalSection('1. BBPS Cooling Periods', [
        'Instant (0 hrs): Mobile Prepaid, DTH, and FASTag transactions.',
        'After 24 hrs: Electricity, LPG Gas, Credit Card, Prepaid Meter, and other utility bills.',
      ]),
      _LegalSection('2. Level 1 — Customer Support', [
        'Raise a ticket in Help & Support using your Transaction ID, or email livexapvtltd@gmail.com / call +91 70966 11156 (Mon–Sat, 10:00 AM – 6:30 PM IST). Acknowledged within 24–48 hours.',
      ]),
      _LegalSection('3. Level 2 — Grievance Officer', [
        'Escalate unresolved tickets after 7 business days to the Designated Grievance Officer (Directors: Prashant Dineshbhai Gilatar / Pinkeshkumar Jayeshbhai Jadawala), Dramivo Private Limited, Andheri West, Mumbai – 400053. Resolution target: 7–15 business days.',
      ]),
      _LegalSection('4. Level 3 — NPCI / RBI Escalation', [
        'Unresolved disputes beyond 30 days may be escalated to NPCI Bharat Connect CMS or the RBI Integrated Ombudsman Scheme (cms.rbi.org.in).',
      ]),
    ],
  ),
];

class LegalDocsScreen extends StatefulWidget {
  const LegalDocsScreen({super.key, this.initialIndex = 0});

  final int initialIndex;

  @override
  State<LegalDocsScreen> createState() => _LegalDocsScreenState();
}

class _LegalDocsScreenState extends State<LegalDocsScreen> {
  late int _index;

  @override
  void initState() {
    super.initState();
    _index = widget.initialIndex.clamp(0, _docs.length - 1);
  }

  @override
  Widget build(BuildContext context) {
    final doc = _docs[_index];

    return Scaffold(
      backgroundColor: RechargColors.bg,
      appBar: AppBar(
        backgroundColor: RechargColors.surface,
        title: const Text(
          'Legal & Policies',
          style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 32),
        children: [
          // Policy Switcher Pills
          SizedBox(
            height: 36,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: _docs.length,
              separatorBuilder: (_, _) => const SizedBox(width: 8),
              itemBuilder: (context, i) {
                final active = i == _index;
                return GestureDetector(
                  onTap: () => setState(() => _index = i),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: active
                          ? RechargColors.crimson
                          : RechargColors.surface,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: active
                            ? RechargColors.crimson
                            : RechargColors.line,
                      ),
                    ),
                    child: Text(
                      _docs[i].tabLabel,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: active ? Colors.white : RechargColors.textDim,
                      ),
                    ),
                  ),
                );
              },
            ),
          ),

          const SizedBox(height: 14),

          // Dark Hero Header
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: RechargGradients.inkDeep,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: RechargColors.crimson,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    doc.eyebrow,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 9.5,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 0.6,
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  doc.title,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 19,
                    fontWeight: FontWeight.w900,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  doc.subtitle,
                  style: const TextStyle(
                    color: Colors.white70,
                    fontSize: 12,
                    height: 1.4,
                  ),
                ),
                const SizedBox(height: 10),
                const Text(
                  'Effective: 17 Dec 2026 · Dramivo Private Limited (CIN: U62099MH2026PTC469447)',
                  style: TextStyle(
                    color: Colors.white54,
                    fontSize: 10.5,
                    fontFamily: 'monospace',
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 14),

          ...doc.sections.map(
            (sec) => Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(15),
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
                      Container(
                        width: 4,
                        height: 16,
                        decoration: BoxDecoration(
                          gradient: RechargGradients.accentRail,
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          sec.title,
                          style: const TextStyle(
                            fontSize: 14.5,
                            fontWeight: FontWeight.w800,
                            color: RechargColors.text,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  ...sec.points.map(
                    (pt) => Padding(
                      padding: const EdgeInsets.only(bottom: 7),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Padding(
                            padding: EdgeInsets.only(top: 3),
                            child: Icon(
                              Icons.check_circle_rounded,
                              size: 14,
                              color: RechargColors.crimson,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              pt,
                              style: const TextStyle(
                                fontSize: 12.5,
                                color: RechargColors.textDim,
                                height: 1.45,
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
          ),
        ],
      ),
    );
  }
}
