import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Receipt,
  SearchCheck,
  MessageSquareWarning,
  ShieldCheck,
  Layers,
  Calculator,
  Wallet,
  BellRing,
  Menu,
  X,
  Lock,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/", label: "Overview & B2B/B2C", page: "p.6–10", icon: LayoutDashboard, end: true },
  { to: "/biller-info", label: "Biller Info (MDM)", page: "p.11", icon: Building2 },
  { to: "/bill-fetch-pay", label: "Bill Fetch & Payment", page: "p.22–45", icon: Receipt },
  { to: "/transaction-status", label: "Transaction Status", page: "p.46", icon: SearchCheck },
  { to: "/complaints", label: "Complaints (v2.0)", page: "p.51", icon: MessageSquareWarning },
  { to: "/biller-validation", label: "Biller Validation", page: "p.58", icon: ShieldCheck },
  { to: "/plan-pull", label: "Plan Pull (MDM)", page: "p.63", icon: Layers },
  { to: "/ccf1", label: "CCF1 Calculator", page: "p.71", icon: Calculator },
  { to: "/deposit-enquiry", label: "Deposit Enquiry", page: "p.76", icon: Wallet },
  { to: "/push-notifications", label: "Push Notifications", page: "p.79", icon: BellRing },
];

export default function Layout({ meta }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderLinks = (onNavigate) => (
    <nav aria-label="BBPS API Modules" className="space-y-0.5 px-2.5 py-3">
      <p className="px-2.5 pb-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
        BBPS v2.8.7 APIs
      </p>
      {NAV_ITEMS.map(({ to, label, page, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center justify-between rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`
          }
        >
          <span className="flex items-center gap-2 min-w-0">
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </span>
          <span className="ml-2 shrink-0 text-xs font-normal text-slate-400 tabular-nums">
            {page}
          </span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="flex items-center justify-between h-13 px-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-indigo-600 text-white flex items-center justify-center text-xs font-semibold">
              BP
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 leading-tight">Recharg BBPS</p>
              <p className="text-xs text-slate-500 leading-tight">BillAvenue v2.8.7</p>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">{renderLinks()}</div>
        <div className="border-t border-slate-200 p-3 bg-slate-50/70">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Lock className="h-3 w-3 text-emerald-600" aria-hidden="true" />
              AES-128-CBC
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                meta?.mode === "live"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {meta?.mode === "live" ? "Live Staging" : "Sandbox"}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 truncate">
            Inst: <span className="font-mono text-slate-700">{meta?.config?.instituteId || "CC01"}</span>
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-full bg-white flex flex-col border-r border-slate-200">
            <div className="flex items-center justify-between h-13 px-4 border-b border-slate-200">
              <span className="text-sm font-semibold text-slate-900">Recharg BBPS</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderLinks(() => setMobileOpen(false))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 h-13 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium text-slate-500 truncate">
              Bharat Bill Payment System Integration Console
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs">
            <span className="hidden sm:inline-block text-slate-500">
              Agent:{" "}
              <span className="font-mono text-slate-700">
                {meta?.config?.agentId || "CC01CC01513515340681"}
              </span>
            </span>
            <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
              v2.8.7
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
