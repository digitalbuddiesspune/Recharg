import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, RefreshCw, LifeBuoy, CheckCircle2, AlertCircle, RotateCcw } from "lucide-react";
import { portalApi, formatRupeesFromPaise } from "../lib/api";
import OperatorLogo from "../components/OperatorLogo";
import { BharatConnectLogo } from "../components/BharatConnectMarks";

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400";

const STATUS_BADGE = {
  SUCCESS: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REFUNDED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  AWAITED: "bg-amber-50 text-amber-700 border-amber-200",
  FAILURE: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function PaymentsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  const [mode, setMode] = useState("TRANS_REF_ID");
  const [queryVal, setQueryVal] = useState("");
  const [fromDate, setFromDate] = useState(weekAgo);
  const [toDate, setToDate] = useState(today);

  const [transactions, setTransactions] = useState([]);
  const [trackResults, setTrackResults] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  async function loadTransactions() {
    const res = await portalApi.listTransactions(50);
    if (res.ok) setTransactions(res.data.transactions || []);
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  async function handleTrack(e) {
    e.preventDefault();
    setLoading(true);
    setNotice(null);
    const res = await portalApi.trackTransaction({
      trackingType: mode,
      trackingValue: queryVal.trim(),
      ...(mode === "MOBILE_NO" ? { fromDate, toDate } : {}),
    });
    setLoading(false);

    if (!res.ok || res.data.responseCode !== "000") {
      setTrackResults([]);
      setNotice({
        type: "error",
        text: res.data.errorInfo?.[0]?.errorMessage || "No matching payment found.",
      });
      return;
    }

    setTrackResults(res.data.txnList || []);
    setNotice({
      type: "success",
      text: `Found ${res.data.txnList?.length || 0} matching payment record(s).`,
    });
  }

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
                My Payments &amp; Order Tracking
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

      {/* Track Payment Search Box (Stage 2: Transaction Query screen — Bharat Connect logo top-right) */}
      <section className="surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Transaction Status Query
            </h2>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {[
                { id: "TRANS_REF_ID", label: "By Transaction ID" },
                { id: "MOBILE_NO", label: "By Mobile Number" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                    mode === tab.id ? "bg-white text-[#E40000] shadow-2xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <BharatConnectLogo variant="primary" className="h-8 sm:h-9 w-auto shrink-0" />
        </div>

        <search>
          <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className={mode === "MOBILE_NO" ? "sm:col-span-5" : "sm:col-span-9"}>
              <label htmlFor="track-input" className="block text-xs font-medium text-slate-700 mb-1">
                {mode === "TRANS_REF_ID" ? "Transaction ID" : "10-Digit Mobile Number"}
              </label>
              <input
                id="track-input"
                type="text"
                value={queryVal}
                onChange={(e) => setQueryVal(e.target.value)}
                placeholder={
                  mode === "TRANS_REF_ID"
                    ? "e.g. CC016348BAAE35618726"
                    : "e.g. 9892506507"
                }
                autoCorrect="off"
                spellCheck={false}
                className={`${INPUT_CLS} font-mono`}
                required
              />
            </div>

            {mode === "MOBILE_NO" && (
              <>
                <div className="sm:col-span-2">
                  <label htmlFor="tr-from" className="block text-xs font-medium text-slate-700 mb-1">From</label>
                  <input
                    id="tr-from"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className={INPUT_CLS}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="tr-to" className="block text-xs font-medium text-slate-700 mb-1">To</label>
                  <input
                    id="tr-to"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className={INPUT_CLS}
                    required
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#E40000] disabled:opacity-50 transition-colors"
              >
                <Search className="h-3.5 w-3.5" />
                {loading ? "Searching..." : "Check Status"}
              </button>
            </div>
          </form>
        </search>

        {notice && (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`rounded-lg border px-3 py-2 text-xs font-medium flex items-center gap-2 ${
              notice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {notice.type === "error" ? <AlertCircle className="h-3.5 w-3.5 shrink-0" /> : <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
            {notice.text}
          </div>
        )}

        {trackResults && trackResults.length > 0 && (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {trackResults.map((t) => (
              <div key={t.txnReferenceId} className="p-3.5 bg-[#FEF2F2]/40 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {t.billerName || t.billerId} • <span className="font-mono text-xs text-[#E40000]">{t.txnReferenceId}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mobile: {t.mobile} • Approval Ref: {t.approvalRefNumber}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatRupeesFromPaise(t.amount)}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE[t.txnStatus] || "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {t.txnStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
