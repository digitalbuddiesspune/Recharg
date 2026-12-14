import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, BellRing, RefreshCw } from "lucide-react";
import { portalApi, formatINR, formatRupeesFromPaise } from "../lib/api";

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900";

export default function WalletPage() {
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

  const [fromDate, setFromDate] = useState(monthAgo);
  const [toDate, setToDate] = useState(today);
  const [transType, setTransType] = useState("");

  const [ledger, setLedger] = useState(null);
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadPassbook(e) {
    if (e) e.preventDefault();
    setLoading(true);
    const [depRes, refRes] = await Promise.all([
      portalApi.enquireWallet({ fromDate, toDate, transType }),
      portalApi.listRefundUpdates(),
    ]);
    setLoading(false);
    if (depRes.ok) setLedger(depRes.data);
    if (refRes.ok) setRefunds(refRes.data.notifications || []);
  }

  useEffect(() => {
    loadPassbook();
  }, []);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Wallet &amp; Passbook
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            View your available balance, bill payment debits, and automatic BBPS refund credits.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadPassbook()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Metallic Crimson-Ink Balance Card (mirrors Recharg mobile_app WalletScreen) */}
      <div className="crimson-hero-card rounded-[22px] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src="/images/Smartphone,%20Receipt%20and%20Rupee%20Coin.webp"
            alt="Digital wallet passbook illustration"
            width="64"
            height="80"
            loading="lazy"
            decoding="async"
            className="h-16 w-14 rounded-xl object-cover border border-white/25 shadow-md shrink-0"
          />
          <div>
            <p className="text-xs text-white/75 font-medium">Available Account Balance</p>
            <p className="text-2xl sm:text-3xl font-black tabular-nums mt-0.5 tracking-tight">
              {formatINR(ledger?.currentBalance ?? 0)}
            </p>
            <p className="text-xs text-white/70 mt-1">
              {ledger?.currency || "INR"} · {ledger?.transaction?.length || 0} ledger entries · {refunds.length} refund alerts
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => loadPassbook()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-red-50 px-3.5 py-2 text-xs font-extrabold text-[#111318] transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#E40000] ${loading ? "animate-spin" : ""}`} />
            Sync Passbook
          </button>
        </div>
      </div>

      {/* Passbook Filters */}
      <form
        onSubmit={loadPassbook}
        className="rounded-2xl border border-slate-200/80 bg-white p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
      >
        <div>
          <label htmlFor="pb-from" className="block text-xs font-medium text-slate-700 mb-1">From Date</label>
          <input id="pb-from" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label htmlFor="pb-to" className="block text-xs font-medium text-slate-700 mb-1">To Date</label>
          <input id="pb-to" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label htmlFor="pb-type" className="block text-xs font-medium text-slate-700 mb-1">Entry Type</label>
          <select id="pb-type" value={transType} onChange={(e) => setTransType(e.target.value)} className={INPUT_CLS}>
            <option value="">All Activity</option>
            <option value="DR">Payments Made (Debit)</option>
            <option value="CR">Credits &amp; Refunds</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#E40000] transition-colors"
        >
          Apply Filter
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Passbook Entries */}
        <section className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Passbook Statement</h2>
          </div>
          {!ledger?.transaction?.length ? (
            <p className="p-5 text-xs sm:text-sm text-slate-500">No entries found in this date range.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {ledger.transaction.map((entry) => {
                const isCredit = entry.transType === "CR";
                return (
                  <div key={entry.transactionId} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${isCredit ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                          }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {entry.remarks || (isCredit ? "Account Credit" : "Bill Payment")}
                        </p>
                        <p className="text-xs text-slate-500 font-mono truncate">
                          {entry.transactionId} • {entry.datetime}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`text-sm sm:text-base font-bold tabular-nums shrink-0 ${isCredit ? "text-emerald-700" : "text-slate-900"
                        }`}
                    >
                      {isCredit ? "+" : "-"}
                      {formatINR(entry.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Refund & Push Status Updates */}
        <section className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
            <BellRing className="h-4 w-4 text-[#E40000]" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Refund &amp; Status Updates</h2>
          </div>
          {refunds.length === 0 ? (
            <p className="p-5 text-xs sm:text-sm text-slate-500">
              Any automatic BBPS refund or delayed payment confirmation updates will appear here.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {refunds.slice(0, 8).map((r) => (
                <div key={r._id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.eventType === "REFUND"
                        ? "bg-indigo-50 text-indigo-700"
                        : "bg-emerald-50 text-emerald-700"
                        }`}
                    >
                      {r.eventType === "REFUND" ? "Refund Processed" : r.responseReason}
                    </span>
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatRupeesFromPaise(r.respAmount)}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-slate-500">{r.txnRefId}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
