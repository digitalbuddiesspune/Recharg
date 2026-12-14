import { useEffect, useState } from "react";
import { Wallet, Search } from "lucide-react";
import { bbpsApi, formatINR } from "../lib/api";
import {
  PageHeader,
  Card,
  Badge,
  AlertBanner,
  JsonPreview,
  INPUT_CLS,
  LABEL_CLS,
  BTN_PRIMARY,
} from "../components/UiPrimitives";

export default function DepositEnquiryPage() {
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  const [fromDate, setFromDate] = useState(weekAgo);
  const [toDate, setToDate] = useState(today);
  const [transType, setTransType] = useState("");
  const [agentsInput, setAgentsInput] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [requestId, setRequestId] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [banner, setBanner] = useState(null);

  async function runEnquiry(e) {
    if (e) e.preventDefault();
    setLoading(true);
    setBanner(null);

    const agents = agentsInput
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await bbpsApi.enquireDeposit({
      fromDate,
      toDate,
      transType,
      agents,
      transactionId: transactionId.trim(),
      requestId: requestId.trim(),
    });
    setLoading(false);
    setResult(res.data);

    if (!res.ok || res.data.responseCode === "200") {
      const msg = res.data.errorInfo?.[0]?.errorMessage || res.data.error || "Deposit enquiry failed.";
      setBanner({ type: "error", title: "Deposit Enquiry Error", message: msg });
    }
  }

  useEffect(() => {
    runEnquiry();
  }, []);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Deposit Enquiry API"
        subtitle="Query agent deposit pool balance and Debit (DR) / Credit (CR) settlement ledger entries."
        pageRef="Pages 76–78"
      />

      {banner && <AlertBanner {...banner} />}

      {result?.currentBalance !== undefined && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
            <p className="text-xs text-slate-500">Current Pool Balance</p>
            <p className="mt-1 text-base font-semibold text-emerald-700 tabular-nums">
              {formatINR(result.currentBalance)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
            <p className="text-xs text-slate-500">Institute ID / Currency</p>
            <p className="mt-1 text-base font-semibold text-slate-900 font-mono">
              {result.instituteId} • {result.currency}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
            <p className="text-xs text-slate-500">Matched Entries</p>
            <p className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
              {result.transaction?.length || 0}
            </p>
          </div>
        </div>
      )}

      <Card
        title="Enquire Deposit Ledger"
        subtitle="POST /billpay/enquireDeposit/fetchDetails/json"
      >
        <form onSubmit={runEnquiry} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label htmlFor="dep-from" className={LABEL_CLS}>From Date</label>
              <input
                id="dep-from"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="dep-to" className={LABEL_CLS}>To Date</label>
              <input
                id="dep-to"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="dep-type" className={LABEL_CLS}>Transaction Type</label>
              <select
                id="dep-type"
                value={transType}
                onChange={(e) => setTransType(e.target.value)}
                className={INPUT_CLS}
              >
                <option value="">All (DR & CR)</option>
                <option value="DR">DR (Debit)</option>
                <option value="CR">CR (Credit)</option>
              </select>
            </div>
            <div>
              <label htmlFor="dep-txn" className={LABEL_CLS}>Transaction ID (opt.)</label>
              <input
                id="dep-txn"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="12 or 20 chars"
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="dep-agents" className={LABEL_CLS}>Agent IDs (opt., comma separated)</label>
              <input
                id="dep-agents"
                value={agentsInput}
                onChange={(e) => setAgentsInput(e.target.value)}
                placeholder="CC01CC01513515340681"
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <label htmlFor="dep-req" className={LABEL_CLS}>Request ID (opt., 35 chars)</label>
              <input
                id="dep-req"
                value={requestId}
                onChange={(e) => setRequestId(e.target.value)}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <button type="submit" disabled={loading} className={BTN_PRIMARY}>
              <Search className="h-3.5 w-3.5" />
              {loading ? "Querying..." : "Enquire Deposits"}
            </button>
          </div>
        </form>
      </Card>

      <Card
        title="Deposit Ledger Entries"
        right={<Wallet className="h-4 w-4 text-slate-400" />}
      >
        {!result?.transaction?.length ? (
          <p className="text-xs text-slate-500">No ledger entries matched your filters.</p>
        ) : (
          <div tabIndex={0} role="region" aria-label="Deposit Ledger" className="table-wrapper">
            <table className="text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-2.5 py-2 font-semibold">Datetime</th>
                  <th className="px-2.5 py-2 font-semibold">Transaction ID</th>
                  <th className="px-2.5 py-2 font-semibold">Agent ID</th>
                  <th className="px-2.5 py-2 font-semibold">Type</th>
                  <th className="px-2.5 py-2 font-semibold text-right">Amount (INR)</th>
                  <th className="px-2.5 py-2 font-semibold">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.transaction.map((entry) => (
                  <tr key={entry.transactionId} className="hover:bg-slate-50">
                    <td className="px-2.5 py-2 font-mono text-slate-600 whitespace-nowrap">{entry.datetime}</td>
                    <td className="px-2.5 py-2 font-mono font-medium text-slate-900">{entry.transactionId}</td>
                    <td className="px-2.5 py-2 font-mono text-slate-600">{entry.agentId}</td>
                    <td className="px-2.5 py-2">
                      <Badge tone={entry.transType === "CR" ? "green" : "red"}>{entry.transType}</Badge>
                    </td>
                    <td className="px-2.5 py-2 font-mono font-semibold text-right tabular-nums">
                      {entry.transType === "CR" ? "+" : "-"}
                      {formatINR(entry.amount)}
                    </td>
                    <td className="px-2.5 py-2 text-slate-600">{entry.remarks || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <JsonPreview title="Deposit Enquiry Raw Response" data={result} />
    </div>
  );
}
