import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ChevronDown,
  UserCircle2,
  Menu,
  X,
  Wallet,
  ReceiptText,
  LifeBuoy,
  Home,
  ChevronRight,
  Zap,
  MessageCircle,
  Smartphone,
  Tv,
  CreditCard,
  Car,
  PlayCircle,
  Building2,
} from "lucide-react";
import { formatINR } from "../lib/api";
import PortalFooter from "./PortalFooter";
import { BMnemonic } from "./BharatConnectMarks";

const NAV_DROPDOWNS = [
  {
    label: "Prepaid",
    items: [
      { label: "Airtel Prepaid", to: "/recharge?category=Mobile%20Prepaid&billerId=BILAVAIRTEL001" },
      { label: "Jio Prepaid", to: "/recharge?category=Mobile%20Prepaid&billerId=JIO000000NAT01" },
      { label: "Vi Prepaid", to: "/recharge?category=Mobile%20Prepaid&billerId=VI0000000NAT01" },
      { label: "BSNL Prepaid", to: "/recharge?category=Mobile%20Prepaid&billerId=BSNL00000NAT01" },
    ],
  },
  {
    label: "DTH",
    items: [
      { label: "Dish TV Recharge", to: "/recharge?category=DTH&billerId=DISH00000NAT01" },
      { label: "Tata Play Recharge", to: "/recharge?category=DTH&billerId=TATAPLAY0NAT01" },
    ],
  },
  {
    label: "Electricity",
    items: [
      { label: "Electricity Bill Pay", to: "/recharge?category=Electricity" },
      { label: "Smart Prepaid Meter", to: "/recharge?category=Prepaid%20Meter" },
    ],
  },
  {
    label: "Bill Payments",
    showBMnemonic: true,
    items: [
      { label: "All Bill Payments (BBPS)", to: "/recharge" },
      { label: "Credit Card Bill", to: "/recharge?category=Credit%20Card" },
      { label: "LPG Gas Cylinder", to: "/recharge?category=LPG%20Gas" },
      { label: "NPS Pension", to: "/recharge?category=National%20Pension%20System" },
    ],
  },
  {
    label: "FASTag & Metro",
    items: [
      { label: "FASTag Recharge", to: "/recharge?category=Fastag" },
      { label: "Delhi Metro NCMC", to: "/recharge?category=NCMC%20Recharge" },
    ],
  },
  {
    label: "OTT",
    items: [
      { label: "ZEE5 Subscriptions", to: "/recharge?category=Subscription" },
    ],
  },
];

const SIDEBAR_GROUPS = [
  {
    section: "Account & Support",
    groups: [
      {
        id: "payments",
        label: "My Payments",
        icon: ReceiptText,
        items: [
          { label: "Payment History", to: "/payments" },
          { label: "Track Payment Status", to: "/payments" },
        ],
      },
      {
        id: "passbook",
        label: "Passbook & Wallet",
        icon: Wallet,
        items: [
          { label: "Balance & Statement", to: "/wallet" },
          { label: "Refund Alerts", to: "/wallet" },
        ],
      },
      {
        id: "help",
        label: "Help & Support",
        icon: LifeBuoy,
        items: [
          { label: "Raise BBPS Complaint", to: "/support" },
          { label: "Track Complaint Ticket", to: "/support" },
        ],
      },
      {
        id: "company",
        label: "Company & Legal",
        icon: Building2,
        items: [
          { label: "About Dramivo Pvt Ltd", to: "/company" },
          { label: "Privacy Policy", to: "/privacy-policy" },
          { label: "Terms & Conditions", to: "/terms" },
          { label: "Refund & Cancellation", to: "/refund-policy" },
          { label: "Grievance Redressal", to: "/grievance-policy" },
        ],
      },
    ],
  },
  {
    section: "Recharges & Bills",
    groups: [
      {
        id: "prepaid",
        label: "Mobile Prepaid",
        icon: Smartphone,
        items: [
          { label: "Quick Mobile Recharge", to: "/recharge?category=Mobile%20Prepaid" },
          { label: "Airtel Prepaid", to: "/recharge?category=Mobile%20Prepaid&billerId=BILAVAIRTEL001" },
          { label: "Jio Prepaid", to: "/recharge?category=Mobile%20Prepaid&billerId=JIO000000NAT01" },
          { label: "Vi Prepaid", to: "/recharge?category=Mobile%20Prepaid&billerId=VI0000000NAT01" },
          { label: "BSNL Prepaid", to: "/recharge?category=Mobile%20Prepaid&billerId=BSNL00000NAT01" },
        ],
      },
      {
        id: "dth",
        label: "DTH Recharge",
        icon: Tv,
        items: [
          { label: "Dish TV", to: "/recharge?category=DTH&billerId=DISH00000NAT01" },
          { label: "Tata Play", to: "/recharge?category=DTH&billerId=TATAPLAY0NAT01" },
        ],
      },
      {
        id: "electricity",
        label: "Electricity & Meter",
        icon: Zap,
        items: [
          { label: "MSEDCL Electricity Bill", to: "/recharge?category=Electricity" },
          { label: "Smart Prepaid Meter", to: "/recharge?category=Prepaid%20Meter" },
        ],
      },
      {
        id: "bills",
        label: "Bills, Gas & Cards",
        icon: CreditCard,
        items: [
          { label: "HDFC Credit Card Bill", to: "/recharge?category=Credit%20Card" },
          { label: "HP LPG Gas Cylinder", to: "/recharge?category=LPG%20Gas" },
          { label: "NPS Pension Contribution", to: "/recharge?category=National%20Pension%20System" },
        ],
      },
      {
        id: "transit",
        label: "FASTag & Metro",
        icon: Car,
        items: [
          { label: "ICICI FASTag Recharge", to: "/recharge?category=Fastag" },
          { label: "Delhi Metro NCMC Card", to: "/recharge?category=NCMC%20Recharge" },
        ],
      },
      {
        id: "ott",
        label: "OTT & Subscriptions",
        icon: PlayCircle,
        items: [
          { label: "ZEE5 Plans", to: "/recharge?category=Subscription" },
        ],
      },
    ],
  },
];

export default function PortalLayout({ meta }) {
  const { pathname, search } = useLocation();
  const [openDropdown, setOpenDropdown] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openSidebarGroups, setOpenSidebarGroups] = useState({});
  const headerRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [pathname, search]);

  function toggleSidebarGroup(id) {
    setOpenSidebarGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  useEffect(() => {
    function handleOutside(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FB] text-slate-900">
      {/* MAIN NAVIGATION HEADER */}
      <header ref={headerRef} className="no-print sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="relative w-full px-4 sm:px-6 lg:px-24 h-14 sm:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Sidebar Trigger Button (shows "Menu" label on mobile like Airtel) */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-1.5 py-1.5 px-1.5 -ml-1.5 rounded-lg text-[#E40000] hover:bg-slate-100 transition-colors"
              aria-label="Open navigation sidebar"
            >
              <Menu className="h-5 w-5" />
              <span className="xl:hidden text-sm font-medium text-slate-700">Menu</span>
            </button>

            {/* Brand Logo (centered icon on mobile, full logo on desktop) */}
            <Link
              to="/"
              className="absolute left-1/2 -translate-x-1/2 xl:static xl:translate-x-0 flex items-center gap-2 shrink-0"
              aria-label="Recharg Home"
            >
              <span className="h-8 w-8 rounded-full bg-[#E40000] text-white flex items-center justify-center shadow-2xs">
                <Zap className="h-4 w-4 fill-white" aria-hidden="true" />
              </span>
              <span className="hidden xl:inline text-xl font-extrabold tracking-tight text-[#E40000]">
                recharg
              </span>
            </Link>
          </div>

          {/* Center Horizontal Navlinks with Hover & Click Dropdowns */}
          <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-1 h-full">
            {NAV_DROPDOWNS.map((group) => {
              const isOpen = openDropdown === group.label;
              return (
                <div
                  key={group.label}
                  className="relative h-full flex items-center"
                  onMouseEnter={() => setOpenDropdown(group.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                    aria-expanded={isOpen}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                      isOpen ? "text-[#E40000] bg-[#FEF2F2]" : "text-slate-700 hover:text-[#E40000]"
                    }`}
                  >
                    {group.showBMnemonic && (
                      <BMnemonic variant="primary" className="h-6 w-auto" />
                    )}
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180 text-[#E40000]" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-1 w-56 z-50">
                      <div className="rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                        {group.items.map((item) => (
                          <Link
                            key={item.label}
                            to={item.to}
                            onClick={() => setOpenDropdown(null)}
                            className="block px-4 py-2 text-sm font-medium text-slate-700 hover:bg-[#FEF2F2] hover:text-[#E40000] transition-colors"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Account Button (opens Sidebar) + Wallet Balance */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/wallet"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-[#FEF2F2] px-3 py-1.5 text-sm font-semibold text-slate-800 hover:text-[#E40000] transition-colors"
            >
              <Wallet className="h-3.5 w-3.5 text-[#E40000]" aria-hidden="true" />
              <span className="tabular-nums">{formatINR(meta?.stats?.currentBalance ?? 0)}</span>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800 hover:text-[#E40000] transition-colors"
            >
              <span>Account</span>
              <UserCircle2 className="h-6 w-6 text-[#E40000]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* SLIDE-OUT SIDEBAR WITH ALL NAV & SERVICE ITEMS */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />

          <aside
            aria-label="Portal sidebar menu"
            className="relative z-10 w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Sidebar Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2"
              >
                <span className="h-7 w-7 rounded-full bg-[#E40000] text-white flex items-center justify-center">
                  <Zap className="h-3.5 w-3.5 fill-white" />
                </span>
                <span className="text-lg font-extrabold text-[#E40000]">recharg</span>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Balance Card inside Sidebar (metallic crimson-ink card) */}
            <div className="mx-4 mt-4 rounded-2xl crimson-hero-card text-white p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-white/75">Available Balance</p>
                <p className="text-lg font-bold tabular-nums mt-0.5">
                  {formatINR(meta?.stats?.currentBalance ?? 0)}
                </p>
              </div>
              <Link
                to="/wallet"
                onClick={() => setSidebarOpen(false)}
                className="rounded-full bg-white text-[#111318] px-3 py-1.5 text-xs font-bold hover:bg-red-50 transition-colors"
              >
                Passbook
              </Link>
            </div>

            {/* Sidebar Scrollable Menu with Expandable Items & Sub-Items */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-4">
              <NavLink
                to="/"
                end
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#FEF2F2] text-[#E40000]"
                      : "text-slate-800 hover:bg-slate-100"
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Home className="h-4 w-4 shrink-0" />
                  Home
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </NavLink>

              <NavLink
                to="/recharge"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#FEF2F2] text-[#E40000]"
                      : "text-slate-800 hover:bg-slate-100"
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <BMnemonic variant="primary" className="h-6 w-auto" />
                  Pay Bill
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </NavLink>

              {SIDEBAR_GROUPS.map((block) => (
                <div key={block.section} className="space-y-1">
                  <p className="px-2.5 pb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                    {block.section}
                  </p>
                  <div className="space-y-1">
                    {block.groups.map((grp) => {
                      const Icon = grp.icon;
                      const isExpanded = Boolean(openSidebarGroups[grp.id]);
                      return (
                        <div key={grp.id} className="rounded-xl overflow-hidden">
                          <button
                            type="button"
                            onClick={() => toggleSidebarGroup(grp.id)}
                            aria-expanded={isExpanded}
                            className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                              isExpanded
                                ? "bg-[#FEF2F2] text-[#E40000]"
                                : "text-slate-800 hover:bg-slate-100"
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>{grp.label}</span>
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                isExpanded ? "rotate-180 text-[#E40000]" : "text-slate-400"
                              }`}
                            />
                          </button>

                          {isExpanded && (
                            <ul className="mt-1 ml-5 pl-3 border-l-2 border-slate-200 space-y-0.5 py-0.5">
                              {grp.items.map((sub) => (
                                <li key={sub.label}>
                                  <Link
                                    to={sub.to}
                                    onClick={() => setSidebarOpen(false)}
                                    className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-[#FEF2F2] hover:text-[#E40000] transition-colors"
                                  >
                                    {sub.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Main Route Content */}
      <main className="flex-1 w-full">
        <Outlet />
      </main>

      {/* Global Corporate & BBPS Footer */}
      <PortalFooter />

      {/* Mobile Floating 3D Rounded Bottom Navigation Bar (mirrors mobile_app & DadapayApp) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-3 pt-1 pointer-events-none"
      >
        <div className="relative mx-auto max-w-md pointer-events-auto">
          <div className="grid grid-cols-5 items-center rounded-[26px] bg-white/95 backdrop-blur-md border border-[#E6E9F0] shadow-[0_8px_28px_rgba(17,19,24,0.16)] px-1.5 py-2">
            <NavLink
              to="/"
              end
              className="flex flex-col items-center gap-1"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`h-7 px-3.5 rounded-full flex items-center justify-center transition-all ${
                      isActive ? "ink-tile text-white" : "text-slate-400"
                    }`}
                  >
                    <Home className="h-4 w-4" />
                  </span>
                  <span className={`text-[11px] leading-none ${isActive ? "font-extrabold text-[#111318]" : "font-semibold text-slate-400"}`}>
                    Home
                  </span>
                </>
              )}
            </NavLink>

            <NavLink
              to="/payments"
              className="flex flex-col items-center gap-1"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`h-7 px-3.5 rounded-full flex items-center justify-center transition-all ${
                      isActive ? "ink-tile text-white" : "text-slate-400"
                    }`}
                  >
                    <ReceiptText className="h-4 w-4" />
                  </span>
                  <span className={`text-[11px] leading-none ${isActive ? "font-extrabold text-[#111318]" : "font-semibold text-slate-400"}`}>
                    History
                  </span>
                </>
              )}
            </NavLink>

            {/* Center slot spacer for socketed crimson Pay FAB */}
            <div className="flex flex-col items-center justify-end h-full pt-5">
              <span className="text-[11px] font-extrabold text-[#111318] leading-none">Pay</span>
            </div>

            <NavLink
              to="/wallet"
              className="flex flex-col items-center gap-1"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`h-7 px-3.5 rounded-full flex items-center justify-center transition-all ${
                      isActive ? "ink-tile text-white" : "text-slate-400"
                    }`}
                  >
                    <Wallet className="h-4 w-4" />
                  </span>
                  <span className={`text-[11px] leading-none ${isActive ? "font-extrabold text-[#111318]" : "font-semibold text-slate-400"}`}>
                    Wallet
                  </span>
                </>
              )}
            </NavLink>

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex flex-col items-center gap-1"
            >
              <span className="h-7 px-3.5 rounded-full flex items-center justify-center text-slate-400">
                <UserCircle2 className="h-4 w-4" />
              </span>
              <span className="text-[11px] font-semibold text-slate-400 leading-none">
                Account
              </span>
            </button>
          </div>

          {/* Socketed Center Pay FAB with original Bharat Connect B Mnemonic on crisp white */}
          <Link
            to="/recharge"
            aria-label="Pay Bills & Recharge"
            className="absolute -top-6 left-1/2 -translate-x-1/2 h-14 w-14 rounded-full bg-white p-1 shadow-[0_10px_22px_rgba(228,0,0,0.30)] flex items-center justify-center"
          >
            <span className="h-full w-full rounded-full bg-white border-2 border-[#E40000] flex items-center justify-center">
              <BMnemonic variant="primary" className="h-8 w-auto" />
            </span>
          </Link>
        </div>
      </nav>

      {/* Floating Help FAB */}
      <Link
        to="/support"
        aria-label="Need Help? Contact Support"
        className="no-print fixed bottom-24 md:bottom-5 right-4 md:right-5 z-30 h-11 w-11 md:h-12 md:w-12 rounded-full bg-[#111318] hover:bg-[#E40000] text-white shadow-lg flex items-center justify-center transition-all hover:scale-105 border border-white/15"
      >
        <MessageCircle className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" />
      </Link>
    </div>
  );
}
