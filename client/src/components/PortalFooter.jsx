import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Zap,
} from "lucide-react";

const SERVICE_LINKS = [
  { label: "Mobile Prepaid", to: "/recharge?category=Mobile%20Prepaid" },
  { label: "DTH Recharge", to: "/recharge?category=DTH" },
  { label: "Electricity Bill", to: "/recharge?category=Electricity" },
  { label: "LPG Gas Cylinder", to: "/recharge?category=LPG%20Gas" },
  { label: "FASTag & Metro NCMC", to: "/recharge?category=Fastag" },
  { label: "Credit Card Bill", to: "/recharge?category=Credit%20Card" },
  { label: "OTT & Subscriptions", to: "/recharge?category=Subscription" },
];

const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "My Payments & Tracking", to: "/payments" },
  { label: "Wallet & Passbook", to: "/wallet" },
  { label: "Help & Support Center", to: "/support" },
  { label: "Company & Legal Info", to: "/company" },
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Terms & Conditions", to: "/terms" },
  { label: "Refund & Cancellation", to: "/refund-policy" },
  { label: "Grievance Policy", to: "/grievance-policy" },
];

export default function PortalFooter() {
  return (
    <footer className="no-print w-full bg-[#111318] text-white border-t border-white/10 mt-10">
      {/* Subtle Crimson Accent Bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#111318] via-[#E40000] to-[#111318]" />

      <div className="w-full px-4 sm:px-6 lg:px-24 pt-10 pb-28 md:pb-10 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Col 1: Brand & Corporate Identity */}
          <div className="lg:col-span-4 space-y-3.5">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="h-8 w-8 rounded-full bg-[#E40000] text-white flex items-center justify-center shadow-sm">
                <Zap className="h-4 w-4 fill-white" aria-hidden="true" />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-white">
                recharg
              </span>
            </Link>

            <p className="text-xs text-white/70 leading-relaxed max-w-sm">
              Instant Mobile, DTH &amp; Bharat Connect (BBPS) utility bill payments with live operator auto-detection, real-time bill fetch, and B-Assured receipts.
            </p>

            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-1.5 text-xs">
              <p className="font-bold text-white flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[#E40000]" />
                DRAMIVO PRIVATE LIMITED
              </p>
              <p className="text-white/65 font-mono">CIN: U62099MH2026PTC469447</p>
              <p className="text-white/65 font-mono">GSTIN: 27AAMCD5442Q1ZY</p>
              <p className="text-white/65 font-mono">UDYAM: UDYAM-MH-26-1141359</p>
            </div>
          </div>

          {/* Col 2: Recharges & Bills */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-white/50">
              Recharges &amp; Bills
            </h2>
            <ul className="space-y-2 text-xs">
              {SERVICE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-white/75 hover:text-[#FF4D4D] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Portal & Compliance */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-white/50">
              Portal &amp; Legal
            </h2>
            <ul className="space-y-2 text-xs">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-white/75 hover:text-[#FF4D4D] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Registered Office & Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-white/50">
              Registered Office &amp; Contact
            </h2>
            <div className="space-y-2.5 text-xs text-white/75">
              <p className="flex items-start gap-2 leading-relaxed">
                <MapPin className="h-3.5 w-3.5 text-[#E40000] shrink-0 mt-0.5" />
                <span>
                  Unit No. A-203 &amp; 204, Kotia Nirman Commercial Premises, New Link Road, Andheri West, Mumbai – 400053, Maharashtra
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#E40000] shrink-0" />
                <a
                  href="mailto:operations@recharg.co"
                  className="hover:text-white transition-colors break-all"
                >
                  operations@recharg.co
                </a>
              </p>
              <p className="flex items-center gap-2 font-mono">
                <Phone className="h-3.5 w-3.5 text-[#E40000] shrink-0" />
                <a href="tel:+917259133404" className="hover:text-white transition-colors">
                  +91 72591 33404
                </a>
              </p>
            </div>

            <Link
              to="/company"
              className="inline-flex items-center gap-1 rounded-lg bg-[#E40000] hover:bg-[#B30000] text-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              View All Company Docs
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Bottom Copyright & Trust Strip */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-white/55">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <p>
              © {new Date().getFullYear()} Dramivo Private Limited. All rights reserved.
            </p>
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link to="/refund-policy" className="hover:text-white transition-colors">
              Refunds
            </Link>
            <Link to="/grievance-policy" className="hover:text-white transition-colors">
              Grievance
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 border border-white/10 px-3 py-1 text-white/80 font-semibold">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Bharat Connect (BBPS) · B-Assured
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
