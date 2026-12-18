import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, LifeBuoy, RotateCcw } from "lucide-react";
import { portalApi, formatRupeesFromPaise } from "../lib/api";
import OperatorLogo from "../components/OperatorLogo";
import { BharatConnectLogo } from "../components/BharatConnectMarks";
import TransactionSearchSection from "../components/TransactionSearchSection";

const STATUS_BADGE = {
  SUCCESS: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REFUNDED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  AWAITED: "bg-amber-50 text-amber-700 border-amber-200",
  FAILURE: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function PaymentsPage() {
  const [transactions, setTransactions] = useState([]);

  async function loadTransactions() {
    const res = await portalApi.listTransactions(50);
    if (res.ok) setTransactions(res.data.transactions || []);
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const totalSpentPaise = transactions
    .filter((t) => t.txnStatus !== "FAILURE")
    .reduce((sum, t) => sum + Number(t.amountInfo?.amount || 0), 0);
  const refundedPaise = transactions
    .filter((t) => t.txnStatus === "REFUNDED")
    .reduce((sum, t) => sum + Number(t.amountInfo?.amount || 0), 0);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-6 space-y-5">
      {/* Clean White Summary Hero so original full-color Bharat Connect logo has optimum visibility */}
      <div className="surface-card rounded-[22px] overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#111318] via-[#E40000] to-[#111318]" />
        <div className="p-5 sm:p-6 bg-white space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#E40000]">
                BBPS PAYMENTS OVERVIEW
              </p>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111318]">
                Transaction History
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                Track any recharge or bill payment in real time, repeat orders, or report an issue.
              </p>
            </div>
            <BharatConnectLogo variant="primary" className="h-10 sm:h-12 w-auto shrink-0" />
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Total Spent</p>
              <p className="text-xl sm:text-2xl font-black text-[#111318] tabular-nums">
                {formatRupeesFromPaise(totalSpentPaise)}
              </p>
            </div>
            <div className="h-9 w-px bg-slate-200 hidden sm:block" />
            <div>
              <p className="text-xs text-slate-500">Refunded</p>
              <p className="text-xl sm:text-2xl font-black text-emerald-700 tabular-nums">
                {formatRupeesFromPaise(refundedPaise)}
              </p>
            </div>
            <button
              type="button"
              onClick={loadTransactions}
              className="sm:ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#111318] hover:bg-[#E40000] px-3.5 py-2 text-xs font-extrabold text-white transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Track Payment Search Box (single Bharat Connect logo stays at top-right of screen hero) */}
      <TransactionSearchSection title="Search Transaction" />

      {/* Full Payment History */}
      <section className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            Payment History ({transactions.length})
          </h2>
        </div>

        {transactions.length === 0 ? (
          <div className="p-6 text-center space-y-2.5">
            <p className="text-xs sm:text-sm text-slate-500">You haven&apos;t made any recharges or bill payments yet.</p>
            <Link
              to="/recharge"
              className="inline-flex items-center rounded-lg bg-black hover:bg-[#E40000] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors"
            >
              Start a Recharge
            </Link>
          </div>
        ) : (
          <div tabIndex={0} role="region" aria-label="Payment History" className="table-wrapper">
            <table className="text-xs sm:text-sm text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <th scope="col" className="px-5 py-2.5 font-semibold">Service / Operator</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Transaction ID</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Mode</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Amount</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Status</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Date</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <OperatorLogo billerId={t.billerId} name={t.billerName} size="sm" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{t.billerName || t.billerId}</p>
                          <p className="text-xs text-slate-500 font-mono">{t.inputParams?.[0]?.paramValue || t.billerCategory}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs font-mono text-slate-700">{t.txnRefId}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{t.paymentMethod?.paymentMode}</td>
                    <td className="px-3 py-3 text-sm font-bold text-slate-900 tabular-nums">
                      {formatRupeesFromPaise(t.amountInfo?.amount)}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_BADGE[t.txnStatus] || "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {t.txnStatus}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(t.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3 text-xs">
                        <Link
                          to={`/recharge?category=${encodeURIComponent(t.billerCategory || "Mobile Prepaid")}&billerId=${t.billerId}`}
                          className="inline-flex items-center gap-1 text-[#E40000] hover:underline font-semibold"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Repeat
                        </Link>
                        <Link
                          to={`/support?txnRefId=${t.txnRefId}`}
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold"
                        >
                          <LifeBuoy className="h-3 w-3" />
                          Help
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
