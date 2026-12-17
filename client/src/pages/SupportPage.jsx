import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Send, Search, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { portalApi, formatRupeesFromPaise } from "../lib/api";
import { BharatConnectLogo } from "../components/BharatConnectMarks";

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400";
const LABEL_CLS = "block text-xs font-medium text-slate-700 mb-1";

export default function SupportPage({ meta }) {
  const [searchParams] = useSearchParams();
  const dispositions = meta?.complaintDispositions || [];

  const [transactions, setTransactions] = useState([]);
  const [complaints, setComplaints] = useState([]);

  const [txnRefId, setTxnRefId] = useState(searchParams.get("txnRefId") || "");
  const [disposition, setDisposition] = useState(
    "Transaction Successful, Amount Debited but services not received"
  );
  const [description, setDescription] = useState("");
  const [trackId, setTrackId] = useState("");
  const [tracked, setTracked] = useState(null);
  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    const [tRes, cRes] = await Promise.all([
      portalApi.listTransactions(20),
      portalApi.listComplaints(),
    ]);
    if (tRes.ok) setTransactions(tRes.data.transactions || []);
    if (cRes.ok) setComplaints(cRes.data.complaints || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleRaiseTicket(e) {
    e.preventDefault();
    setSubmitting(true);
    setBanner(null);

    const res = await portalApi.registerComplaint({
      complaintType: "Transaction",
      txnRefId: txnRefId.trim(),
      complaintDisposition: disposition,
      complaintDesc: description.trim() || disposition,
    });
    setSubmitting(false);

    if (!res.ok || res.data.responseCode !== "000") {
      setBanner({
        type: "error",
        text: res.data.errorInfo?.[0]?.errorMessage || "Unable to submit your complaint.",
      });
      return;
    }

    setTrackId(res.data.complaintId);
    setDescription("");
    setBanner({
      type: "success",
      text: `Ticket raised! Your BBPS Complaint ID is ${res.data.complaintId}.`,
    });
    await loadData();
  }

  async function handleTrack(e, idOverride) {
    if (e) e.preventDefault();
    const id = (idOverride || trackId).trim();
    if (!id) return;
    setBanner(null);

    const res = await portalApi.trackComplaint(id);
    if (!res.ok || res.data.complaintResponseCode !== "000") {
      setTracked(null);
      setBanner({
        type: "error",
        text: res.data.errorInfo?.[0]?.errorMessage || "No complaint found with that ID.",
      });
      return;
    }
    setTracked(res.data);
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-6 space-y-5">
      {/* Clean White Support Hero so original full-color Bharat Connect logo has optimum visibility */}
      <div className="surface-card rounded-[22px] overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#111318] via-[#E40000] to-[#111318]" />
        <div className="p-5 sm:p-6 bg-white flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#E40000]">
              24×7 BHARAT CONNECT CARE
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111318]">
              Help &amp; Support Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg">
              Raise a BBPS complaint if your payment was debited without recharge/bill credit, or track an existing ticket in real time.
            </p>
          </div>
          <div className="flex flex-col items-end gap-3 shrink-0 self-end sm:self-start">
            <BharatConnectLogo variant="primary" className="h-10 sm:h-12 w-auto" />
            <img
              src="/images/secure.webp"
              alt="Secure BBPS customer support and instant refund illustration"
              width="160"
              height="120"
              loading="lazy"
              decoding="async"
              className="hidden sm:block h-20 w-32 object-cover rounded-xl border border-slate-200 shadow-xs"
            />
          </div>
        </div>
      </div>

      {banner && (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${banner.type === "error"
            ? "border-rose-200 bg-rose-50 text-rose-800"
            : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
        >
          {banner.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{banner.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Raise Complaint Form (Stage 2: Bharat Connect logo top-right) */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Raise a Complaint
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Submitted directly to Bharat Connect (NPCI CMS) for guaranteed resolution.
              </p>
            </div>
            <BharatConnectLogo variant="primary" className="h-8 w-auto shrink-0" />
          </div>

          <form onSubmit={handleRaiseTicket} className="space-y-3.5">
            <div>
              <label htmlFor="sup-txn" className={LABEL_CLS}>
                Transaction ID <span className="text-rose-600">*</span>
              </label>
              <input
                id="sup-txn"
                list="my-txns-list"
                value={txnRefId}
                onChange={(e) => setTxnRefId(e.target.value)}
                placeholder="Select a recent transaction or enter Transaction ID"
                className={`${INPUT_CLS} font-mono`}
                required
              />
              <datalist id="my-txns-list">
                {transactions.map((t) => (
                  <option key={t.txnRefId} value={t.txnRefId}>
                    {t.billerName} — {formatRupeesFromPaise(t.amountInfo?.amount)}
                  </option>
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="sup-reason" className={LABEL_CLS}>
                What went wrong? <span className="text-rose-600">*</span>
              </label>
              <select
                id="sup-reason"
                value={disposition}
                onChange={(e) => setDisposition(e.target.value)}
                className={INPUT_CLS}
                required
              >
                {dispositions.map((d) => (
                  <option key={d.code} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sup-desc" className={LABEL_CLS}>
                Additional Details <span className="text-slate-400 font-normal">(optional, max 255 chars)</span>
              </label>
              <textarea
                id="sup-desc"
                rows={3}
                maxLength={255}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share any helpful details about the issue..."
                className={INPUT_CLS}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#E40000] disabled:opacity-50 transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>

          {/* Cooling Period Consumer Note */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 flex items-start gap-2.5">
            <Clock className="h-4 w-4 text-[#E40000] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800">When can I raise a complaint?</p>
              <p className="mt-0.5 leading-relaxed">
                <strong>Instant (0 hrs):</strong> Mobile Prepaid, DTH, and FASTag.{" "}
                <strong>After 24 hrs:</strong> Electricity, Gas, Credit Card, Broadband, and other utility bills.
              </p>
            </div>
          </div>
        </section>

        {/* Right: Track Ticket + My Tickets (Stage 2: Complaint Status screen — Bharat Connect logo top-right) */}
        <div className="lg:col-span-5 space-y-4">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Complaint Status
              </h2>
              <BharatConnectLogo variant="primary" className="h-7 sm:h-8 w-auto shrink-0" />
            </div>
            <form onSubmit={handleTrack} className="flex gap-2">
              <input
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                placeholder="Enter Complaint ID (e.g. CC01...)"
                aria-label="Complaint ID"
                className={`${INPUT_CLS} font-mono`}
                required
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-800 hover:bg-slate-900 hover:text-white hover:border-slate-900 shrink-0 transition-colors"
              >
                <Search className="h-3.5 w-3.5" />
                Track
              </button>
            </form>

            {tracked && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2]/50 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-900">{tracked.complaintId}</span>
                  <span className="rounded-full bg-[#E40000] text-white px-2.5 py-0.5 text-xs font-semibold">
                    {tracked.complaintStatus}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed">{tracked.complaintRemarks}</p>
                {tracked.txnRefId && (
                  <p className="text-slate-500">
                    Transaction: <span className="font-mono text-slate-700">{tracked.txnRefId}</span>
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                My Support Tickets ({complaints.length})
              </h2>
            </div>
            {complaints.length === 0 ? (
              <p className="p-5 text-xs sm:text-sm text-slate-500">No support tickets raised yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <button
                    key={c.complaintId}
                    type="button"
                    onClick={() => {
                      setTrackId(c.complaintId);
                      handleTrack(null, c.complaintId);
                    }}
                    className="w-full text-left px-5 py-3 hover:bg-slate-50 flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-mono font-bold text-[#E40000]">{c.complaintId}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{c.complaintDisposition}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 shrink-0">
                      {c.complaintStatus}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
