import { Link } from "react-router-dom";
import {
  Building2,
  CheckCircle2,
  FileText,
  LifeBuoy,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { LEGAL_DOCS, LEGAL_META } from "../data/legalDocs";

const LEGAL_TABS = [
  { key: "privacy", label: "Privacy Policy", to: "/privacy-policy" },
  { key: "terms", label: "Terms & Conditions", to: "/terms" },
  { key: "refund", label: "Refund & Cancellation", to: "/refund-policy" },
  { key: "grievance", label: "Grievance Policy", to: "/grievance-policy" },
];

export default function LegalPage({ docKey = "privacy" }) {
  const doc = LEGAL_DOCS[docKey] || LEGAL_DOCS.privacy;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-6 space-y-6">
      {/* Dark Metallic Hero */}
      <section className="ink-hero-card rounded-[22px] p-6 sm:p-8 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 h-52 w-52 rounded-full bg-[#E40000]/25 blur-2xl"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded bg-[#E40000] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
              <FileText className="h-3 w-3" />
              {doc.eyebrow}
            </span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              {doc.title}
            </h1>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              {doc.subtitle}
            </p>
          </div>

          <div className="rounded-2xl bg-white/8 border border-white/10 px-4 py-3 text-xs space-y-1 shrink-0">
            <p className="text-white/60">Effective Date</p>
            <p className="text-sm font-bold text-white">{LEGAL_META.effectiveDate}</p>
            <p className="text-white/65 font-mono pt-1">
              {LEGAL_META.companyName}
            </p>
            <p className="text-white/55 font-mono">CIN: {LEGAL_META.cin}</p>
          </div>
        </div>
      </section>

      {/* Legal Policy Switcher Tabs */}
      <nav
        aria-label="Legal documents navigation"
        className="surface-card rounded-2xl p-1.5 overflow-x-auto"
      >
        <div className="flex items-center gap-1 min-w-max">
          {LEGAL_TABS.map((tab) => {
            const active = tab.key === docKey;
            return (
              <Link
                key={tab.key}
                to={tab.to}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                  active
                    ? "ink-tile-crimson text-white"
                    : "text-slate-600 hover:bg-[#FEF2F2] hover:text-[#E40000]"
                }`}
              >
                <span className="relative z-10">{tab.label}</span>
              </Link>
            );
          })}
          <Link
            to="/company"
            className="rounded-xl px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 hover:text-[#111318] transition-colors whitespace-nowrap"
          >
            Company &amp; Statutory Info →
          </Link>
        </div>
      </nav>

      {/* Legal Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <article className="lg:col-span-8 space-y-4">
          {doc.sections.map((sec) => (
            <section
              key={sec.heading}
              className="surface-card rounded-[20px] p-5 sm:p-6 space-y-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318] shrink-0" />
                <h2 className="text-base sm:text-lg font-bold text-[#111318] tracking-tight">
                  {sec.heading}
                </h2>
              </div>

              {sec.paragraphs?.map((p) => (
                <p
                  key={p}
                  className="text-xs sm:text-sm text-slate-600 leading-relaxed"
                >
                  {p}
                </p>
              ))}

              {sec.bullets?.length > 0 && (
                <ul className="space-y-2 pt-0.5">
                  {sec.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#E40000] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>

        {/* Right Sidebar: Corporate Entity & Support Box */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <div className="surface-card rounded-[20px] p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#E40000]" />
              <h2 className="text-sm font-bold text-[#111318]">
                Legal Entity Details
              </h2>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p className="font-bold text-[#111318]">{LEGAL_META.companyName}</p>
              <p className="font-mono">CIN: {LEGAL_META.cin}</p>
              <p className="font-mono">GSTIN: {LEGAL_META.gstin}</p>
              <p className="font-mono">UDYAM: {LEGAL_META.udyam}</p>
              <p className="pt-1 flex items-start gap-2 leading-relaxed">
                <MapPin className="h-3.5 w-3.5 text-[#E40000] shrink-0 mt-0.5" />
                <span>{LEGAL_META.registeredOffice}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#E40000] shrink-0" />
                <a
                  href={`mailto:${LEGAL_META.email}`}
                  className="font-semibold text-[#111318] hover:text-[#E40000] break-all"
                >
                  {LEGAL_META.email}
                </a>
              </p>
              <p className="flex items-center gap-2 font-mono">
                <Phone className="h-3.5 w-3.5 text-[#E40000] shrink-0" />
                <span>{LEGAL_META.phones}</span>
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/company"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#111318] hover:bg-[#E40000] text-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Full Company Profile
              </Link>
              <Link
                to="/support"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#111318] px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <LifeBuoy className="h-3.5 w-3.5 text-[#E40000]" />
                Raise a BBPS Ticket
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
