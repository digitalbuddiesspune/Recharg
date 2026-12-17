export const LEGAL_META = {
  companyName: "Dramivo Private Limited",
  brandName: "Recharg",
  website: "https://www.recharg.co",
  cin: "U62099MH2026PTC469447",
  gstin: "27AAMCD5442Q1ZY",
  udyam: "UDYAM-MH-26-1141359",
  email: "livexapvtltd@gmail.com",
  phones: "+91 70966 11156 / +91 93282 20017",
  registeredOffice:
    "Unit No. A-203 & 204, Kotia Nirman Commercial Premises Co-op Society Ltd, New Link Road, Andheri West, Mumbai Suburban, Mumbai – 400053, Maharashtra, India",
  operationalOffice:
    "JQ3R+7X5, Kalewadi, Rahatani Road, Near Vimal Garden, Pimpri-Chinchwad, Pune – 411017, Maharashtra, India",
  effectiveDate: "17 December 2026",
  directors: "Prashant Dineshbhai Gilatar & Pinkeshkumar Jayeshbhai Jadawala",
};

export const LEGAL_DOCS = {
  privacy: {
    slug: "/privacy-policy",
    shortTitle: "Privacy Policy",
    eyebrow: "DATA PROTECTION & DPDP ACT 2023",
    title: "Privacy Policy",
    subtitle:
      "How Dramivo Private Limited collects, uses, safeguards, and retains your personal and payment information on Recharg.",
    sections: [
      {
        heading: "1. Introduction & Data Fiduciary",
        paragraphs: [
          "This Privacy Policy explains how Dramivo Private Limited (CIN: U62099MH2026PTC469447), operating the Recharg web portal and mobile application (collectively, the \"Platform\"), collects, processes, stores, and protects personal data in compliance with the Information Technology Act, 2000, the IT (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and the Digital Personal Data Protection (DPDP) Act, 2023.",
          "By accessing or using Recharg for mobile recharges, DTH packs, or Bharat Connect (BBPS) utility bill payments, you consent to the practices described in this policy.",
        ],
      },
      {
        heading: "2. Information We Collect",
        bullets: [
          "Service & Biller Details: 10-digit mobile numbers, telecom circle, DTH subscriber IDs, electricity/gas consumer numbers, FASTag vehicle registration numbers, credit card last-4 digits (for bill fetch), and NPS PRAN details entered by you.",
          "Contact & Receipt Information: Full name, mobile number, and optional email address used to generate and deliver B-Assured transaction receipts and support updates.",
          "Transaction & Payment Metadata: Payment mode selected (UPI, Debit Card, Credit Card, Wallet, Bharat QR), masked VPA/account reference, BBPS transaction reference IDs, approval numbers, timestamps, and status logs.",
          "Technical & Device Data: IP address, browser/app version, and channel identifiers required by NPCI Bharat Connect (BBPS) security and anti-fraud guidelines.",
        ],
      },
      {
        heading: "3. Information We Do Not Store",
        paragraphs: [
          "Recharg never asks for or stores your UPI PIN, ATM PIN, net-banking passwords, OTPs, full debit/credit card numbers, or CVV codes. All sensitive payment authentication occurs strictly through authorized payment gateways and banking networks.",
        ],
      },
      {
        heading: "4. How We Use Your Information",
        bullets: [
          "Auto-detect telecom operators and circles and display relevant recharge packs.",
          "Fetch live utility bills, validate biller accounts, compute applicable NBBL CCF1 convenience fees, and process BBPS payments.",
          "Deliver B-Assured digital receipts, passbook statements, refund notifications, and NPCI CMS complaint tracking.",
          "Prevent fraud, unauthorized transactions, and fulfill statutory tax (GST/TDS), RBI, and NPCI audit obligations.",
        ],
      },
      {
        heading: "5. Sharing & Disclosure",
        paragraphs: [
          "We do not sell or rent your personal data to third-party marketers. Data is shared strictly on a need-to-know basis with Bharat Connect (NPCI) / authorized BBPOU partners, the relevant biller or telecom operator you choose to pay, telecom number-lookup services for operator detection, and statutory or law-enforcement authorities when required by Indian law.",
        ],
      },
      {
        heading: "6. Security & Retention",
        paragraphs: [
          "We implement industry-standard safeguards including HTTPS/TLS transport encryption, AES-128-CBC encrypted BBPS API payloads, role-based access controls, and continuous transaction monitoring. Transaction records and tax logs are retained for the period mandated under RBI, NPCI, and Indian tax laws (typically up to 8 years), after which data is securely purged or anonymized.",
        ],
      },
      {
        heading: "7. Your Rights & Contact",
        paragraphs: [
          "You may request access to, correction of, or deletion of your non-statutory personal details, or withdraw consent for optional communications, by emailing livexapvtltd@gmail.com. Statutory transaction records required by law cannot be deleted prior to the mandatory retention period.",
        ],
      },
    ],
  },
  terms: {
    slug: "/terms",
    shortTitle: "Terms & Conditions",
    eyebrow: "PLATFORM TERMS OF USE",
    title: "Terms & Conditions",
    subtitle:
      "Rules, responsibilities, fees, and legal terms governing your use of Recharg services operated by Dramivo Private Limited.",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        paragraphs: [
          "These Terms & Conditions constitute a legally binding agreement between you (\"User\") and Dramivo Private Limited (\"Company\", \"we\", \"us\"), having its registered office at Unit No. A-203 & 204, Kotia Nirman Commercial Premises Co-op Society Ltd, New Link Road, Andheri West, Mumbai – 400053, Maharashtra.",
          "By using Recharg (web or mobile app), you confirm that you are at least 18 years of age, competent to contract under the Indian Contract Act, 1872, and agree to comply with these terms and all applicable NPCI Bharat Connect (BBPS) rules.",
        ],
      },
      {
        heading: "2. Scope of Services",
        paragraphs: [
          "Recharg provides an online consumer interface for Prepaid Mobile recharges, DTH recharges, OTT subscriptions, Electricity, LPG Gas, Prepaid Meters, FASTag, Metro NCMC, Credit Card bill payments, and NPS contributions powered through Bharat Connect (BBPS).",
          "Availability of specific billers, recharge plans, live bill fetch, and payment modes depends on the respective biller's MDM rules and NPCI/BBPOU connectivity.",
        ],
      },
      {
        heading: "3. User Responsibilities & Accuracy",
        bullets: [
          "Verify all input parameters (mobile number, operator, telecom circle, consumer number, vehicle registration, or card details) before confirming payment.",
          "Auto-detected telecom operator and circle information is provided for convenience; ported (MNP) numbers should always be double-checked before checkout.",
          "Do not use Recharg for fraudulent, unlawful, money-laundering, or unauthorized commercial scraping activities.",
        ],
      },
      {
        heading: "4. Pricing, Convenience Fees & Taxes",
        paragraphs: [
          "Recharge pack prices and utility bill amounts are fetched directly from the respective operators/billers. Where NPCI/NBBL mandates a Customer Convenience Fee (CCF1) plus applicable 18% GST (such as select categories), the exact breakdown is transparently displayed before you authorize payment.",
        ],
      },
      {
        heading: "5. Payment Mode Restrictions",
        paragraphs: [
          "In accordance with NPCI BBPS circulars, certain biller categories (including Credit Card bill payments) restrict funding via Credit Cards or Wallets and only permit UPI, Debit Cards, or approved bank channels. Recharg enforces these rules automatically at checkout.",
        ],
      },
      {
        heading: "6. Limitation of Liability",
        paragraphs: [
          "Dramivo Private Limited acts as a payment facilitation and bill-aggregation platform. While we strive for instant processing and 99.9% uptime, we are not liable for delays, plan changes, service disconnections, or late-payment penalties caused by third-party billers, telecom operators, banks, or network outages. Our aggregate liability for any disputed transaction shall not exceed the actual transaction amount paid by you.",
        ],
      },
      {
        heading: "7. Intellectual Property & Governing Law",
        paragraphs: [
          "All Recharg branding, UI designs, software, and content belong to Dramivo Private Limited. Third-party operator and biller logos belong to their respective owners and are used solely for service identification. These Terms are governed by the laws of India, and courts in Mumbai, Maharashtra shall have exclusive jurisdiction over any disputes.",
        ],
      },
    ],
  },
  refund: {
    slug: "/refund-policy",
    shortTitle: "Refund & Cancellation",
    eyebrow: "PAYMENTS, REVERSALS & TAT",
    title: "Refund & Cancellation Policy",
    subtitle:
      "Clear timelines and rules for failed transactions, auto-reversals, and BBPS payment disputes on Recharg.",
    sections: [
      {
        heading: "1. Finality of Successful Transactions",
        paragraphs: [
          "All mobile recharges, DTH packs, FASTag/Metro top-ups, and utility bill payments are processed in real time. Once a transaction is marked SUCCESS and confirmed by the operator or biller, it cannot be cancelled, reversed, or refunded.",
        ],
      },
      {
        heading: "2. Failed or Timed-Out Transactions (Auto-Refund)",
        bullets: [
          "If your bank account, UPI, or wallet is debited but the recharge or bill payment fails (status: FAILURE), an automatic refund is initiated immediately.",
          "Recharg Wallet refunds are typically credited within minutes and reflected in your Wallet & Passbook.",
          "UPI, Debit Card, and Credit Card refunds are reversed back to your original payment source within 3 to 7 business days, subject to your issuing bank's settlement cycle and RBI turnaround-time (TAT) norms.",
        ],
      },
      {
        heading: "3. Pending / Awaited Transactions",
        paragraphs: [
          "Occasionally a biller or banking switch may return a pending status (AWAITED). Recharg continuously reconciles pending orders via BBPS status checks and push notifications. Within 24 to 48 hours, the transaction either settles as SUCCESS (service delivered) or automatically triggers a full REFUND.",
        ],
      },
      {
        heading: "4. Incorrect Details Entered by User",
        paragraphs: [
          "Dramivo Private Limited is not responsible for recharges or bill payments completed against an incorrect mobile number, DTH ID, consumer number, or wrong operator/circle selected by the user. Please double-check all details prior to tapping Pay.",
        ],
      },
      {
        heading: "5. Duplicate Payments or Unadjusted Bills",
        paragraphs: [
          "If you experience a duplicate debit or your utility bill still reflects as unpaid despite a SUCCESS B-Assured receipt, please raise a formal BBPS Complaint from our Help & Support Center (/support) using your 20-character Transaction ID. Your complaint is routed directly to NPCI CMS for guaranteed resolution with the biller.",
        ],
      },
    ],
  },
  grievance: {
    slug: "/grievance-policy",
    shortTitle: "Grievance Policy",
    eyebrow: "NPCI BBPS CMS & ESCALATION",
    title: "Grievance Redressal Policy",
    subtitle:
      "Structured multi-tier customer complaint resolution aligned with NPCI Bharat Connect (BBPS) and RBI guidelines.",
    sections: [
      {
        heading: "1. BBPS Complaint Cooling Periods",
        bullets: [
          "Instant (0 Hours): Mobile Prepaid, DTH, and FASTag transactions can be reported immediately if amount is debited without service delivery.",
          "After 24 Hours: Electricity, LPG Gas, Credit Card, Broadband, Prepaid Meter, and other utility bill payments become eligible for NPCI CMS transaction complaints 24 hours after payment.",
        ],
      },
      {
        heading: "2. Level 1 — Self-Service & Customer Support",
        paragraphs: [
          "Log a complaint directly through the Recharg Help & Support Center (/support) using your Transaction Reference ID and select the applicable NPCI disposition reason. You will receive a unique BBPS Complaint ID instantly and can track live resolution updates anytime.",
          "You may also email our support desk at livexapvtltd@gmail.com or call +91 70966 11156 (Monday to Saturday, 10:00 AM – 6:30 PM IST). All Level 1 queries are acknowledged within 24–48 hours.",
        ],
      },
      {
        heading: "3. Level 2 — Designated Grievance Officer",
        paragraphs: [
          "If your issue is not resolved satisfactorily at Level 1 within 7 business days, escalate with your Transaction ID and Complaint ID to the Grievance Officer:",
        ],
        bullets: [
          "Entity: Dramivo Private Limited (CIN: U62099MH2026PTC469447)",
          "Designated Officer: Grievance Officer (Directors — Prashant Dineshbhai Gilatar / Pinkeshkumar Jayeshbhai Jadawala)",
          "Registered Office: Unit No. A-203 & 204, Kotia Nirman Commercial Premises Co-op Society Ltd, New Link Road, Andheri West, Mumbai – 400053, Maharashtra",
          "Email: livexapvtltd@gmail.com · Phone: +91 70966 11156 / +91 93282 20017",
          "Target Resolution: Within 7 to 15 business days of escalation.",
        ],
      },
      {
        heading: "4. Level 3 — Regulatory Escalation",
        paragraphs: [
          "If a BBPS transaction dispute remains unresolved beyond 30 days from initial lodgement, or if you remain dissatisfied with the final response, you may escalate the grievance to the NPCI Bharat Connect Centralised Complaint Management System or the Reserve Bank of India (RBI) Integrated Ombudsman Scheme at https://cms.rbi.org.in.",
        ],
      },
    ],
  },
};
