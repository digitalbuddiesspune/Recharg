import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, RefreshCw, MessageSquareWarning } from "lucide-react";
import { bbpsApi, formatRupeesFromPaise } from "../lib/api";
import {
  PageHeader,
  Card,
  Badge,
  AlertBanner,
  JsonPreview,
  INPUT_CLS,
  LABEL_CLS,
  BTN_PRIMARY,
  BTN_SECONDARY,
} from "../components/UiPrimitives";

const STATUS_TONE = {
  SUCCESS: "green",
  FAILURE: "red",
  AWAITED: "amber",
  REFUNDED: "indigo",
};

export default function TransactionStatusPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const today = new Date().toISOString().slice(0, 10);
  const [trackingType, setTrackingType] = useState("TRANS_REF_ID");
  const [trackingValue, setTrackingValue] = useState(searchParams.get("txnRefId") || "");
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [banner, setBanner] = useState(null);
  const [history, setHistory] = useState([]);

  async function loadHistory() {
    const res = await bbpsApi.listTransactions(50);
    if (res.ok) setHistory(res.data.transactions || []);
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function runCheck(override) {
    setLoading(true);
    setBanner(null);
    const payload = override || {
      trackingType,
      trackingValue: trackingValue.trim(),
      ...(trackingType === "MOBILE_NO" ? { fromDate, toDate } : {}),
    };
    const res = await bbpsApi.checkTransactionStatus(payload);
    setLoading(false);
    setResult(res.data);

    if (!res.ok || res.data.responseCode !== "000") {
      const msg = res.data.errorInfo?.[0]?.errorMessage || "No matching transaction found.";
      setBanner({ type: "error", title: `Status Check (${res.data.responseCode || "ERR"})`, message: msg });
    } else {
      setBanner({
        type: "success",
        title: `Found ${res.data.txnList?.length || 0} transaction(s)`,
        message: `Status Request ID: ${res.data.statusRequestId}`,
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runCheck();
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Transaction Status API"
        subtitle="Fetch status by TRANS_REF_ID (12/20 chars), MOBILE_NO (10 digits + date range), or REQUEST_ID (35 chars)."
        pageRef="Pages 46–50"
        actions={
          <button type="button" onClick={loadHistory} className={BTN_SECONDARY}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh History
          </button>
        }
      />

      {banner && <AlertBanner {...banner} />}

      <Card
        title="Query Transaction Status"
        subtitle="POST /billpay/transactionstatus/fetchinfo/json — Note: For AWAITED transactions, raise status check after 15 minutes."
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <fieldset className="space-y-1.5">
            <legend className={LABEL_CLS}>Tracking Type</legend>
            <div className="flex flex-wrap gap-3">
              {[
                { id: "TRANS_REF_ID", label: "Transaction Ref ID (12/20 chars)" },
                { id: "MOBILE_NO", label: "Customer Mobile + Date Range" },
                { id: "REQUEST_ID", label: "Request ID (35 chars)" },
              ].map((opt) => (
                <label key={opt.id} className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="trackingType"
                    value={opt.id}
                    checked={trackingType === opt.id}
                    onChange={(e) => setTrackingType(e.target.value)}
                    className="accent-indigo-600"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className={trackingType === "MOBILE_NO" ? "sm:col-span-2" : "sm:col-span-3"}>
              <label htmlFor="track-val" className={LABEL_CLS}>
                {trackingType === "TRANS_REF_ID"
                  ? "Transaction Reference ID *"
                  : trackingType === "MOBILE_NO"
                  ? "Customer Mobile Number *"
                  : "35-Character Request ID *"}
              </label>
              <input
                id="track-val"
                value={trackingValue}
                onChange={(e) => setTrackingValue(e.target.value)}
                placeholder={
                  trackingType === "TRANS_REF_ID"
                    ? "e.g. CC015135BAAE00044817"
                    : trackingType === "MOBILE_NO"
                    ? "e.g. 9892506507"
                    : "35-char alphanumeric Request ID"
                }
                autoCorrect="off"
                spellCheck={false}
                className={`${INPUT_CLS} font-mono`}
                required
              />
            </div>

            {trackingType === "MOBILE_NO" && (
              <>
                <div>
                  <label htmlFor="from-date" className={LABEL_CLS}>From Date *</label>
                  <input
                    id="from-date"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className={INPUT_CLS}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="to-date" className={LABEL_CLS}>To Date *</label>
                  <input
                    id="to-date"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className={INPUT_CLS}
                    required
                  />
                </div>
              </>
            )}

            <div className={trackingType === "MOBILE_NO" ? "sm:col-span-4 flex justify-end" : ""}>
              <button type="submit" disabled={loading} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
                <Search className="h-3.5 w-3.5" />
                {loading ? "Checking..." : "Check Status"}
              </button>
            </div>
          </div>
        </form>
      </Card>

      {result?.txnList?.length > 0 && (
        <Card title={`Status Query Results (${result.txnList.length})`}>
          <div tabIndex={0} role="region" aria-label="Status Check Results" className="table-wrapper">
            <table className="text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 bg-slate-50">
                  <th className="px-2.5 py-2 font-semibold">Txn Ref ID</th>
                  <th className="px-2.5 py-2 font-semibold">Biller</th>
                  <th className="px-2.5 py-2 font-semibold">Mobile</th>
                  <th className="px-2.5 py-2 font-semibold">Amount</th>
                  <th className="px-2.5 py-2 font-semibold">Status</th>
                  <th className="px-2.5 py-2 font-semibold">Approval Ref</th>
                  <th className="px-2.5 py-2 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.txnList.map((t) => (
                  <tr key={t.txnReferenceId}>
                    <td className="px-2.5 py-2 font-mono font-medium text-slate-900">{t.txnReferenceId}</td>
                    <td className="px-2.5 py-2">{t.billerId}</td>
                    <td className="px-2.5 py-2 font-mono">{t.mobile}</td>
                    <td className="px-2.5 py-2 tabular-nums font-medium">{formatRupeesFromPaise(t.amount)}</td>
                    <td className="px-2.5 py-2">
                      <Badge tone={STATUS_TONE[t.txnStatus] || "slate"}>{t.txnStatus}</Badge>
                    </td>
                    <td className="px-2.5 py-2 font-mono text-slate-600">{t.approvalRefNumber}</td>
                    <td className="px-2.5 py-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/complaints?txnRefId=${t.txnReferenceId}`)}
                        className="text-indigo-600 hover:underline inline-flex items-center gap-1 text-xs font-medium"
                      >
                        <MessageSquareWarning className="h-3 w-3" />
                        Complaint
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Local MongoDB Transaction History */}
      <Card
        title={`Recent BBPS Transactions (${history.length})`}
        subtitle="Click any Txn Ref ID to run live Transaction Status API against it."
      >
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">
            No completed transactions yet. Execute a payment on the Bill Fetch & Payment page first.
          </p>
        ) : (
          <div tabIndex={0} role="region" aria-label="Transaction History" className="table-wrapper">
            <table className="text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 bg-slate-50">
                  <th className="px-2.5 py-2 font-semibold">Txn Ref ID</th>
                  <th className="px-2.5 py-2 font-semibold">Biller</th>
                  <th className="px-2.5 py-2 font-semibold">Mode / Ch</th>
                  <th className="px-2.5 py-2 font-semibold">Amount</th>
                  <th className="px-2.5 py-2 font-semibold">Status</th>
                  <th className="px-2.5 py-2 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50">
                    <td className="px-2.5 py-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTrackingType("TRANS_REF_ID");
                          setTrackingValue(t.txnRefId);
                          runCheck({ trackingType: "TRANS_REF_ID", trackingValue: t.txnRefId });
                        }}
                        className="font-mono font-medium text-indigo-700 hover:underline"
                      >
                        {t.txnRefId}
                      </button>
                    </td>
                    <td className="px-2.5 py-2 text-slate-800">{t.billerName || t.billerId}</td>
                    <td className="px-2.5 py-2 text-slate-600">
                      {t.paymentMethod?.paymentMode} / {t.initChannel}
                    </td>
                    <td className="px-2.5 py-2 tabular-nums font-medium">
                      {formatRupeesFromPaise(t.amountInfo?.amount)}
                    </td>
                    <td className="px-2.5 py-2">
                      <Badge tone={STATUS_TONE[t.txnStatus] || "slate"}>{t.txnStatus}</Badge>
                    </td>
                    <td className="px-2.5 py-2 font-mono text-slate-500">
                      {new Date(t.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <JsonPreview title="Transaction Status Raw Response" data={result} />
    </div>
  );
}
