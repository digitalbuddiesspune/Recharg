import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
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
} from "lucide-react";
import { SERVICE_CATEGORIES, formatINR } from "../lib/api";
import CategoryIcon from "./CategoryIcon";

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
    label: "Bills & Cards",
    items: [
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
  {
    label: "Help",
    items: [
      { label: "Raise BBPS Complaint", to: "/support" },
      { label: "Track Payment Status", to: "/payments" },
      { label: "Refunds & Passbook", to: "/wallet" },
    ],
  },
];

export default function PortalLayout({ meta }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const headerRef = useRef(null);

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
        <div className="w-full px-4 sm:px-6 lg:px-24 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Sidebar Trigger Button */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-[#E40000] transition-colors"
              aria-label="Open navigation sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <span className="h-8 w-8 rounded-full bg-[#E40000] text-white flex items-center justify-center shadow-2xs">
                <Zap className="h-4 w-4 fill-white" aria-hidden="true" />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-[#E40000]">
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
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-base font-medium transition-colors ${
                      isOpen ? "text-[#E40000] bg-[#FEF2F2]" : "text-slate-700 hover:text-[#E40000]"
                    }`}
                  >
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

            <NavLink
              to="/payments"
              className={({ isActive }) =>
                `rounded-lg px-2.5 py-2 text-base font-medium transition-colors ${
                  isActive ? "text-[#E40000] font-semibold" : "text-slate-700 hover:text-[#E40000]"
                }`
              }
            >
              My Payments
            </NavLink>

            <NavLink
              to="/wallet"
              className={({ isActive }) =>
                `rounded-lg px-2.5 py-2 text-base font-medium transition-colors ${
                  isActive ? "text-[#E40000] font-semibold" : "text-slate-700 hover:text-[#E40000]"
                }`
              }
            >
              Passbook
            </NavLink>
          </nav>

          {/* Right Account Button (opens Sidebar) + Wallet Balance */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/wallet"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-[#FEF2F2] px-3 py-1.5 text-base font-semibold text-slate-800 hover:text-[#E40000] transition-colors"
            >
              <Wallet className="h-3.5 w-3.5 text-[#E40000]" aria-hidden="true" />
              <span className="tabular-nums">{formatINR(meta?.stats?.currentBalance ?? 0)}</span>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-1.5 text-base font-semibold text-slate-800 hover:text-[#E40000] transition-colors"
            >
              <UserCircle2 className="h-6 w-6 text-[#E40000]" aria-hidden="true" />
              <span>Account</span>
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

            {/* Balance Card inside Sidebar */}
            <div className="mx-4 mt-4 rounded-xl bg-gradient-to-r from-[#C80000] to-[#E40000] text-white p-4 flex items-center justify-between">
              <div>
                <p className="text-base text-red-100">Available Balance</p>
                <p className="text-xl font-bold tabular-nums mt-0.5">
                  {formatINR(meta?.stats?.currentBalance ?? 0)}
                </p>
              </div>
              <Link
                to="/wallet"
                onClick={() => setSidebarOpen(false)}
                className="rounded-full bg-white text-[#E40000] px-3 py-1.5 text-base font-bold hover:bg-red-50 transition-colors"
              >
                Passbook
              </Link>
            </div>

            {/* Sidebar Scrollable Sections */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* Primary Navigation */}
              <div>
                <p className="px-2 pb-1.5 text-base font-bold uppercase tracking-wider text-slate-400">
                  Navigation
                </p>
                <div className="space-y-0.5">
                  {[
                    { to: "/", label: "Home", icon: Home, end: true },
                    { to: "/recharge", label: "Recharge & Bill Pay", icon: Zap },
                    { to: "/payments", label: "My Payments & Tracking", icon: ReceiptText },
                    { to: "/wallet", label: "Wallet & Passbook", icon: Wallet },
                    { to: "/support", label: "Help & Complaints", icon: LifeBuoy },
                  ].map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-xl px-3 py-2.5 text-base font-medium transition-colors ${
                          isActive
                            ? "bg-[#FEF2F2] text-[#E40000] font-semibold"
                            : "text-slate-700 hover:bg-slate-100"
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        {label}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </NavLink>
                  ))}
                </div>
              </div>

              {/* All BBPS Services */}
              <div>
                <p className="px-2 pb-1.5 text-base font-bold uppercase tracking-wider text-slate-400">
                  Recharges &amp; Bill Payments
                </p>
                <div className="space-y-0.5">
                  {SERVICE_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.key}
                      to={`/recharge?category=${encodeURIComponent(cat.key)}`}
                      onClick={() => setSidebarOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-base text-slate-700 hover:bg-[#FEF2F2] hover:text-[#E40000] transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="h-7 w-7 rounded-full bg-[#EEF1FA] text-slate-800 flex items-center justify-center shrink-0">
                          <CategoryIcon category={cat.key} className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-medium">{cat.label}</span>
                      </span>
                      <span className="text-base text-slate-400">{cat.badge}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Route Content — Note: HomePage uses full-bleed white hero then padded sections */}
      <main className="flex-1 w-full">
        <Outlet />
      </main>

      {/* Floating Help FAB (like Airtel's bottom-right green WhatsApp FAB) */}
      <Link
        to="/support"
        aria-label="Need Help? Contact Support"
        className="no-print fixed bottom-5 right-5 z-30 h-12 w-12 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </Link>
    </div>
  );
}
