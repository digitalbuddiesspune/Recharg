import { useState } from "react";
import {
  Search,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  KeyRound,
  Calendar,
} from "lucide-react";
import { portalApi, formatRupeesFromPaise } from "../lib/api";
import OperatorLogo from "./OperatorLogo";

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400";

const STATUS_BADGE = {
  SUCCESS: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REFUNDED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  AWAITED: "bg-amber-50 text-amber-700 border-amber-200",
  FAILURE: "bg-rose-50 text-rose-700 border-rose-200",
};

/**
 * Shared Bharat Connect Transaction Search component:
 * - Option A: B-Connect TXN ID (Received in Pay Response)
 * - Option B: Mobile Number & Date Range with mandatory OTP authentication
 * Displays all 6 BBPS response fields: agentId, amount, billerName, txnDate, txnReferenceId, txnStatus.
 */
export default function TransactionSearchSection({ title = "Search Transaction" }) {
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  const [mode, setMode] = useState("TRANS_REF_ID");
  const [queryVal, setQueryVal] = useState("");
  const [fromDate, setFromDate] = useState(weekAgo);
  const [toDate, setToDate] = useState(today);

  // OTP state for Mobile Number & Date Range authentication
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [localFallbackOtp, setLocalFallbackOtp] = useState("");
  const [demoOtpHint, setDemoOtpHint] = useState("");
  const [otpSending, setOtpSending] = useState(false);

  const [trackResults, setTrackResults] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  function resetOtpState() {
    setOtpRequested(false);
    setOtpInput("");
    setLocalFallbackOtp("");
    setDemoOtpHint("");
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setQueryVal("");
    setNotice(null);
    setTrackResults(null);
    resetOtpState();
  }

  async function handleGenerateOtp() {
    const mobile = queryVal.trim();
    if (!/^\d{10}$/.test(mobile)) {
      setNotice({
        type: "error",
        text: "Please enter a valid 10-digit mobile number first.",
      });
      return;
    }
    if (!fromDate || !toDate || fromDate > toDate) {
      setNotice({
        type: "error",
        text: "Please select a valid From Date and To Date range.",
      });
      return;
    }

    setOtpSending(true);
    setNotice(null);
    const res = await portalApi.sendTxnSearchOtp(mobile);
    setOtpSending(false);

    if (res.ok && res.data?.ok) {
      setOtpRequested(true);
      setLocalFallbackOtp("");
      setDemoOtpHint(res.data.demoOtp ? String(res.data.demoOtp) : "");
      setNotice({
        type: "success",
        text: res.data.demoOtp
          ? `OTP generated for ${mobile} (Sandbox OTP: ${res.data.demoOtp}).`
          : `OTP sent to mobile number ${mobile}. Enter it below to search.`,
      });
      return;
    }

    // Fallback when talking to an older deployed server without /send-otp
    if (res.status === 404) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      setOtpRequested(true);
      setLocalFallbackOtp(code);
      setDemoOtpHint(code);
      setNotice({
        type: "success",
        text: `OTP generated for ${mobile} (Sandbox OTP: ${code}).`,
      });
      return;
    }

    setNotice({
      type: "error",
      text: res.data?.error || "Could not generate OTP. Please try again.",
    });
  }

  async function handleTrack(e) {
    e.preventDefault();
    const val = queryVal.trim();
    if (!val) return;

    if (mode === "MOBILE_NO") {
      if (!/^\d{10}$/.test(val)) {
        setNotice({ type: "error", text: "Mobile number must be 10 numeric digits." });
        return;
      }
      if (!fromDate || !toDate || fromDate > toDate) {
        setNotice({ type: "error", text: "Please select a valid date range." });
        return;
      }
      if (!otpRequested) {
        await handleGenerateOtp();
        return;
      }
      if (!/^\d{4,6}$/.test(otpInput.trim())) {
        setNotice({
          type: "error",
          text: "Please enter the OTP sent to your mobile number to authenticate.",
        });
        return;
      }

      setLoading(true);
      setNotice(null);
      if (localFallbackOtp) {
        if (otpInput.trim() !== localFallbackOtp) {
          setLoading(false);
          setNotice({ type: "error", text: "Invalid OTP. Please check and try again." });
          return;
        }
      } else {
        const vRes = await portalApi.verifyTxnSearchOtp(val, otpInput.trim());
        if (!vRes.ok || !vRes.data?.verified) {
          setLoading(false);
          setNotice({
            type: "error",
            text: vRes.data?.error || "Invalid or expired OTP.",
          });
          return;
        }
      }
    } else {
      setLoading(true);
      setNotice(null);
    }

    const res = await portalApi.trackTransaction({
      trackingType: mode,
      trackingValue: val,
      ...(mode === "MOBILE_NO" ? { fromDate, toDate } : {}),
    });
    setLoading(false);

    if (!res.ok || res.data.responseCode !== "000") {
      setTrackResults([]);
      setNotice({
        type: "error",
        text: res.data.errorInfo?.[0]?.errorMessage || "No matching transaction found.",
      });
      return;
    }

    if (mode === "MOBILE_NO") {
      resetOtpState();
    }

    setTrackResults(res.data.txnList || []);
    setNotice({
      type: "success",
      text: `Found ${res.data.txnList?.length || 0} matching transaction record(s).`,
    });
  }

  return (
    <section className="surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            {title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Search using B-Connect TXN ID or Mobile Number &amp; Date Range (OTP verified).
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Transaction Search Method"
          className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs gap-1"
        >
          {[
            { id: "TRANS_REF_ID", label: "B-Connect TXN ID" },
            { id: "MOBILE_NO", label: "Mobile No. & Date Range" },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => switchMode(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  active
                    ? "bg-white text-[#E40000] shadow-2xs ring-1 ring-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full border ${
                    active ? "border-[#E40000] bg-[#E40000]" : "border-slate-400"
                  }`}
                />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <search>
        <form onSubmit={handleTrack} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className={mode === "MOBILE_NO" ? "sm:col-span-5" : "sm:col-span-9"}>
              <label htmlFor="track-input" className="block text-xs font-medium text-slate-700 mb-1">
                {mode === "TRANS_REF_ID"
                  ? "B-Connect TXN ID (Received in Pay Response) *"
                  : "10-Digit Mobile Number *"}
              </label>
              <input
                id="track-input"
                type={mode === "MOBILE_NO" ? "tel" : "text"}
                maxLength={mode === "MOBILE_NO" ? 10 : 35}
                value={queryVal}
                onChange={(e) => {
                  const v =
                    mode === "MOBILE_NO"
                      ? e.target.value.replace(/\D/g, "").slice(0, 10)
                      : e.target.value;
                  setQueryVal(v);
                  if (mode === "MOBILE_NO" && otpRequested) resetOtpState();
                }}
                placeholder={
                  mode === "TRANS_REF_ID"
                    ? "e.g. CC016348BAAE35618726"
                    : "Enter 10-digit mobile number"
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
                  <label htmlFor="tr-from" className="block text-xs font-medium text-slate-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-slate-400" /> From Date *
                    </span>
                  </label>
                  <input
                    id="tr-from"
                    type="date"
                    value={fromDate}
                    onChange={(e) => {
                      setFromDate(e.target.value);
                      if (otpRequested) resetOtpState();
                    }}
                    className={INPUT_CLS}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="tr-to" className="block text-xs font-medium text-slate-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-slate-400" /> To Date *
                    </span>
                  </label>
                  <input
                    id="tr-to"
                    type="date"
                    value={toDate}
                    onChange={(e) => {
                      setToDate(e.target.value);
                      if (otpRequested) resetOtpState();
                    }}
                    className={INPUT_CLS}
                    required
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-3">
              {mode === "MOBILE_NO" && !otpRequested ? (
                <button
                  type="button"
                  onClick={handleGenerateOtp}
                  disabled={otpSending}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E40000] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-black disabled:opacity-50 transition-colors"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {otpSending ? "Sending OTP..." : "Generate OTP"}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#E40000] disabled:opacity-50 transition-colors"
                >
                  <Search className="h-3.5 w-3.5" />
                  {loading
                    ? "Searching..."
                    : mode === "MOBILE_NO"
                      ? "Verify OTP & Search"
                      : "Search Transaction"}
                </button>
              )}
            </div>
          </div>

          {mode === "MOBILE_NO" && otpRequested && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  OTP authentication required for <strong className="font-mono">{queryVal}</strong>
                  {demoOtpHint && (
                    <span className="ml-2 inline-flex items-center rounded-md bg-white border border-amber-300 px-2 py-0.5 font-mono font-bold text-amber-900">
                      OTP: {demoOtpHint}
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full sm:w-44 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono font-bold text-slate-900"
                  required
                />
                <button
                  type="button"
                  onClick={handleGenerateOtp}
                  disabled={otpSending}
                  className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Resend
                </button>
              </div>
            </div>
          )}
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
          {notice.type === "error" ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          )}
          {notice.text}
        </div>
      )}

      {trackResults && trackResults.length > 0 && (
        <div className="space-y-3">
          {trackResults.map((t) => {
            const fields = [
              { label: "agentId", value: t.agentId || "—" },
              {
                label: "amount",
                value: `${formatRupeesFromPaise(t.amount)} (${t.amount} paise)`,
              },
              { label: "billerName", value: t.billerName || t.billerId || "—" },
              { label: "txnDate", value: t.txnDate || "—" },
              { label: "txnReferenceId", value: t.txnReferenceId || "—" },
              { label: "txnStatus", value: t.txnStatus || "—" },
            ];
            return (
              <div
                key={t.txnReferenceId}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs"
              >
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <OperatorLogo billerId={t.billerId} name={t.billerName} size="sm" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {t.billerName || t.billerId}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {t.txnReferenceId}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-black text-slate-900 tabular-nums">
                      {formatRupeesFromPaise(t.amount)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        STATUS_BADGE[t.txnStatus] ||
                        "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {t.txnStatus}
                    </span>
                  </div>
                </div>

                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {fields.map((f) => (
                    <div
                      key={f.label}
                      className="rounded-lg bg-slate-50/80 border border-slate-100 px-3 py-2"
                    >
                      <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        &lt;{f.label}&gt;
                      </p>
                      <p className="font-mono font-bold text-slate-900 mt-0.5 break-all">
                        {f.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
