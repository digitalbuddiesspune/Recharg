import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Copy,
  FileCheck2,
  Landmark,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";

const STATUTORY_IDS = [
  { label: "Corporate Identity Number (CIN)", value: "U62099MH2026PTC469447", sub: "MCA · Incorporated 16 Mar 2026" },
  { label: "GST Registration Number (GSTIN)", value: "27AAMCD5442Q1ZY", sub: "Regular · Form GST REG-06 · 19 May 2026" },
  { label: "Company PAN", value: "AAMCD5442Q", sub: "Income Tax Department · e-PAN" },
  { label: "Company TAN", value: "MUMD37599C", sub: "Ref 88305929752950/TAN/NEW · Form 49B" },
  { label: "Udyam Registration (MSME)", value: "UDYAM-MH-26-1141359", sub: "Micro Enterprise · Issued 18 May 2026" },
];

const DIRECTORS = [
  {
    initials: "PG",
    name: "Prashant Dineshbhai Gilatar",
    role: "Director & Co-Founder",
    shares: "5,000 Equity Shares (50%)",
    location: "Surat, Gujarat – 395005",
    phone: "+91 93282 20017",
    panMasked: "BWDPG****A",
    aadhaarMasked: "XXXX XXXX 4355",
  },
  {
    initials: "PJ",
    name: "Pinkeshkumar Jayeshbhai Jadawala",
    role: "Director & Co-Founder",
    shares: "5,000 Equity Shares (50%)",
    location: "Surat, Gujarat – 395005",
    phone: "+91 81601 81207",
    panMasked: "AUMPJ****Q",
    aadhaarMasked: "XXXX XXXX 1684",
  },
];

const MOA_OBJECTS = [
  "Software development, web development, mobile application development & IT consultancy",
  "Network management, cybersecurity services & database management",
  "Development, management & maintenance of online platforms, websites & e-commerce solutions",
  "IT infrastructure, cloud computing services & data storage solutions",
  "Media services: content creation, digital marketing, social media, video production & graphic design",
  "IT support & maintenance services for individuals, firms, companies & institutions",
];

const NIC_CODES = [
  { code: "46205", desc: "Wholesale of flowers and plants (NIC 46 / 4620 · Trading)" },
  { code: "46209", desc: "Wholesale of other agricultural raw materials n.e.c. (NIC 46 / 4620 · Trading)" },
  { code: "46301", desc: "Wholesale of fruits & vegetables (NIC 46 / 4630 · Trading)" },
];

const AOA_HIGHLIGHTS = [
  "Governed under Table F — Company Limited by Shares (Companies Act, 2013 · 92 Articles)",
  "Share Capital & Rights (Art. 1–8), Lien & Calls on Shares (Art. 9–18), Transfer & Transmission (Art. 19–27)",
  "Forfeiture, Alteration of Capital, Capitalisation & Buy-Back (Art. 28–41)",
  "General Meetings, Quorum & Electronic Voting under Section 108 (Art. 42–59)",
  "Board of Directors, Committees, Common Seal & KMP Provisions (Art. 60–79)",
  "Dividends, Accounts, Winding Up & Officer Indemnity (Art. 80–91) · Witnessed 14 Mar 2026 by Nidhi (ACA, Surat)",
];

const VERIFIED_DOCS = [
  "Certificate of Incorporation (COI)",
  "e-PAN Card (Income Tax Dept.)",
  "TAN Allotment Letter (Form 49B)",
  "GST Registration (Form GST REG-06)",
  "Udyam MSME Registration Certificate",
  "e-MOA (Form INC-33 · Table A)",
  "e-AOA (Form INC-34 · Table F)",
  "Directors KYC Verified (2 Directors)",
];

export default function CompanyPage() {
  const [copied, setCopied] = useState("");

  function copyValue(val) {
    navigator.clipboard?.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(""), 1800);
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-6 space-y-6">
      {/* Metallic Dark Corporate Hero */}
      <section className="ink-hero-card rounded-[22px] p-6 sm:p-8 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 h-52 w-52 rounded-full bg-[#E40000]/25 blur-2xl"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#E40000] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                MCA Verified
              </span>
              <span className="rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                GST Regular
              </span>
              <span className="rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                MSME Micro
              </span>
              <span className="rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                Inc. 16 Mar 2026
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-full bg-[#E40000] flex items-center justify-center shrink-0">
                <Building2 className="h-4 w-4 text-white" />
              </span>
              DRAMIVO PRIVATE LIMITED
            </h1>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              Private Limited Company (Limited by Shares) incorporated under the Companies Act, 2013 — Corporate, Statutory, Governance &amp; Compliance Disclosures.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 rounded-2xl bg-white/8 border border-white/10 px-5 py-4 shrink-0">
            <div>
              <p className="text-xs text-white/60">Authorized Capital</p>
              <p className="text-sm sm:text-base font-bold tabular-nums mt-0.5">₹1,00,000</p>
            </div>
            <div>
              <p className="text-xs text-white/60">Equity Shares</p>
              <p className="text-sm sm:text-base font-bold tabular-nums mt-0.5">10,000 × ₹10</p>
            </div>
            <div>
              <p className="text-xs text-white/60">Team Size</p>
              <p className="text-sm sm:text-base font-bold tabular-nums mt-0.5">5 Members</p>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Statutory & Tax Registrations */}
      <section className="surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
          <h2 className="text-base sm:text-lg font-bold text-[#111318] tracking-tight">
            Statutory &amp; Tax Registrations
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {STATUTORY_IDS.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200/80 bg-[#FAFBFD] p-4 flex items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <p className="text-sm font-bold font-mono text-[#111318] break-all">
                  {item.value}
                </p>
                <p className="text-xs text-slate-500">{item.sub}</p>
              </div>
              <button
                type="button"
                onClick={() => copyValue(item.value)}
                aria-label={`Copy ${item.label}`}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:border-[#E40000] hover:text-[#E40000] px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied === item.value ? "Copied" : "Copy"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Offices & Directors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Registered & Operational Addresses */}
        <section className="lg:col-span-6 surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
            <h2 className="text-base sm:text-lg font-bold text-[#111318] tracking-tight">
              Registered Offices &amp; Contact
            </h2>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-[#FEF2F2]/60 border border-[#FECACA] p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E40000] flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Registered Office (ROC &amp; GST)
              </p>
              <p className="text-xs sm:text-sm text-[#111318] leading-relaxed">
                Unit No. A-203 &amp; 204, Kotia Nirman Commercial Premises Co-op Society Ltd, New Link Road, Andheri West, Mumbai Suburban, Mumbai – 400053, Maharashtra, India
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E40000]" />
                Operational Enterprise Unit (Udyam / MSME)
              </p>
              <p className="text-xs sm:text-sm text-[#111318] leading-relaxed">
                JQ3R+7X5, Kalewadi, Rahatani Road, Near Vimal Garden, Pimpri-Chinchwad, Pune – 411017, Maharashtra, India
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
              <div className="rounded-xl border border-slate-200/80 px-3.5 py-2.5">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#E40000]" /> Official Email
                </dt>
                <dd className="font-bold text-[#111318] mt-0.5 break-all">livexapvtltd@gmail.com</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 px-3.5 py-2.5">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#E40000]" /> Contact Numbers
                </dt>
                <dd className="font-bold font-mono text-[#111318] mt-0.5">+91 70966 11156 · +91 93282 20017</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 px-3.5 py-2.5">
                <dt className="text-slate-500">ROC &amp; Commencement</dt>
                <dd className="font-bold text-[#111318] mt-0.5">ROC Mumbai / CRC Manesar · 01 May 2026</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 px-3.5 py-2.5">
                <dt className="text-slate-500">DIC / MSME-DFO</dt>
                <dd className="font-bold text-[#111318] mt-0.5">Pune / Mumbai (Maharashtra)</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Board of Directors & Shareholding */}
        <section className="lg:col-span-6 surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
            <h2 className="text-base sm:text-lg font-bold text-[#111318] tracking-tight flex items-center gap-2">
              <Users className="h-4 w-4 text-[#E40000]" />
              Board of Directors &amp; Shareholding
            </h2>
          </div>

          <div className="space-y-3.5">
            {DIRECTORS.map((d) => (
              <div
                key={d.name}
                className="rounded-2xl border border-slate-200/80 bg-[#FAFBFD] p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 rounded-full ink-tile text-white text-sm font-black flex items-center justify-center shrink-0">
                    <span className="relative z-10">{d.initials}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#111318] truncate">{d.name}</p>
                    <p className="text-xs font-semibold text-[#E40000]">
                      {d.role} · {d.shares}
                    </p>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-2.5 text-xs pt-2 border-t border-slate-200/70">
                  <div>
                    <dt className="text-slate-500">Resident Of</dt>
                    <dd className="font-semibold text-[#111318]">{d.location}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Contact</dt>
                    <dd className="font-mono font-semibold text-[#111318]">{d.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Director PAN (Masked)</dt>
                    <dd className="font-mono font-semibold text-[#111318]">{d.panMasked}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Aadhaar (Masked)</dt>
                    <dd className="font-mono font-semibold text-[#111318]">{d.aadhaarMasked}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. MOA Objects & Banking/MSME */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
            <h2 className="text-base sm:text-lg font-bold text-[#111318] tracking-tight">
              Business Objects (e-MOA · Form INC-33)
            </h2>
          </div>

          <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-xs font-bold text-[#B30000]">
            Primary Classification (Clause 3a): Other Information Technology &amp; Computer Service Activities n.e.c.
          </div>

          <ul className="space-y-2">
            {MOA_OBJECTS.map((obj) => (
              <li key={obj} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <CheckCircle2 className="h-4 w-4 text-[#E40000] shrink-0 mt-0.5" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-5 surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
            <h2 className="text-base sm:text-lg font-bold text-[#111318] tracking-tight flex items-center gap-2">
              <Landmark className="h-4 w-4 text-[#E40000]" />
              Banking &amp; MSME Details
            </h2>
          </div>

          <dl className="divide-y divide-slate-100 text-xs">
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-slate-500">Bank Name</dt>
              <dd className="font-bold text-[#111318]">State Bank of India (SBI)</dd>
            </div>
            <div className="py-2 flex justify-between items-center gap-2">
              <dt className="text-slate-500">IFSC Code</dt>
              <dd className="flex items-center gap-1.5 font-mono font-bold text-[#111318]">
                SBIN0008369
                <button
                  type="button"
                  onClick={() => copyValue("SBIN0008369")}
                  className="text-[#E40000] hover:underline text-xs font-sans font-semibold"
                >
                  {copied === "SBIN0008369" ? "Copied" : "Copy"}
                </button>
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-slate-500">Account No. (Masked)</dt>
              <dd className="font-mono font-bold text-[#111318]">XXXXXXX0388</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-slate-500">MSME Classification</dt>
              <dd className="font-bold text-[#111318]">Micro Enterprise (FY 2026–27)</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-slate-500">Major Activity (Udyam)</dt>
              <dd className="font-bold text-[#111318]">Trading (PSL) · IEC Inactive</dd>
            </div>
          </dl>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-bold text-[#111318]">Registered NIC Codes</p>
            {NIC_CODES.map((n) => (
              <div key={n.code} className="flex items-start gap-2 text-xs text-slate-600">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-bold text-[#111318] shrink-0">
                  {n.code}
                </span>
                <span>{n.desc}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 4. e-AOA Governance & Verified Documents Checklist */}
      <section className="surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
          <h2 className="text-base sm:text-lg font-bold text-[#111318] tracking-tight flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#E40000]" />
            Articles of Association (e-AOA · Form INC-34) &amp; Verified Documents
          </h2>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-600">
          {AOA_HIGHLIGHTS.map((item) => (
            <li key={item} className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-[#E40000] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <p className="text-xs font-bold text-[#111318] flex items-center gap-1.5">
            <FileCheck2 className="h-4 w-4 text-emerald-600" />
            Verified Compliance Documents on File
          </p>
          <div className="flex flex-wrap gap-2">
            {VERIFIED_DOCS.map((doc) => (
              <span
                key={doc}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {doc}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
