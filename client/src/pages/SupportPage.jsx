import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Send,
  Search,
  CheckCircle2,
  AlertCircle,
  MessageSquareText,
  X,
  ChevronDown,
  Check,
} from "lucide-react";
import { portalApi, formatRupeesFromPaise } from "../lib/api";
import { BharatConnectLogo } from "../components/BharatConnectMarks";

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400";
const LABEL_CLS = "block text-xs font-medium text-slate-700 mb-1";

// Official NPCI Bharat Connect Predefined Transaction Dispositions (all 8)
const TRANSACTION_DISPOSITIONS = [
  "Transaction Successful, Amount Debited but services not received",
  "Transaction Successful, Amount Debited but Service Disconnected or Service Stopped",
  "Transaction Successful, Amount Debited but Late Payment Surcharge Charges add in next bill",
  "Erroneously paid in wrong account",
  "Duplicate Payment",
  "Erroneously paid the wrong amount",
  "Payment information not received from Biller or Delay in receiving payment information from the Biller.",
  "Bill Paid but Amount not adjusted or still showing due amount.",
];

export default function SupportPage({ meta }) {
  const [searchParams] = useSearchParams();

  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  // Use all 8 official Transaction dispositions cleanly deduped
  const dispositionList = (() => {
    const seen = new Set();
    const out = [];
    for (const raw of [
      ...TRANSACTION_DISPOSITIONS,
      ...(meta?.complaintDispositions || [])
        .map((d) => (typeof d === "string" ? d : d?.name))
        .filter(Boolean),
    ]) {
      const norm = raw.trim().replace(/\.+$/, "").toLowerCase();
      if (!seen.has(norm)) {
        seen.add(norm);
        out.push(raw);
      }
    }
    return out;
  })();

  const [transactions, setTransactions] = useState([]);
  const [complaints, setComplaints] = useState([]);

  // Tab: Complaint Registration vs Complaint Tracking
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") === "track" ? "track" : "register"
  );

  // 4 Input Fields for Transaction-Type Complaint Registration:
  // (a) Type of complaint = Transaction (radio)
  const complaintType = "Transaction";
  // (b) B-Connect Transaction ID OR Mobile Number + Date Range combination
  const [refMode, setRefMode] = useState("TXN_ID"); // "TXN_ID" | "MOBILE_DATE"
  const [txnRefId, setTxnRefId] = useState(searchParams.get("txnRefId") || "");
  const [mobileNo, setMobileNo] = useState("");
  const [fromDate, setFromDate] = useState(weekAgo);
  const [toDate, setToDate] = useState(today);
  // (c) Complaint Disposition dropdown
  const [disposition, setDisposition] = useState(TRANSACTION_DISPOSITIONS[0]);
  const [dispMenuOpen, setDispMenuOpen] = useState(false);
  const dispRef = useRef(null);
  // (d) Complaint Description
  const [description, setDescription] = useState("");

  const [registerResponse, setRegisterResponse] = useState(null);
  const [showSmsModal, setShowSmsModal] = useState(false);

  // Complaint Tracking: Complaint Type (Transaction radio) + Complaint ID ONLY
  const [trackId, setTrackId] = useState("");
  const [tracked, setTracked] = useState(null);

  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [tracking, setTracking] = useState(false);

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

  useEffect(() => {
    function handleOutside(e) {
      if (dispRef.current && !dispRef.current.contains(e.target)) {
        setDispMenuOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === "Escape") setDispMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  async function handleRaiseTicket(e) {
    e.preventDefault();
    setBanner(null);
    setRegisterResponse(null);

    let effectiveTxnId = txnRefId.trim();
    const cleanMob = mobileNo.replace(/\D/g, "");

    if (refMode === "TXN_ID") {
      if (!effectiveTxnId) {
        setBanner({
          type: "error",
          text: "Please enter a B-Connect Transaction ID.",
        });
        return;
      }
    } else {
      if (!/^[6-9]\d{9}$/.test(cleanMob) || !fromDate || !toDate) {
        setBanner({
          type: "error",
          text: "Please enter a valid 10-digit Mobile Number and From/To date range.",
        });
        return;
      }
    }

    if (!description.trim()) {
      setBanner({
        type: "error",
        text: "Please enter a Complaint Description.",
      });
      return;
    }

    setSubmitting(true);

    // If registering by Mobile Number + Date Range, resolve matching B-Connect Transaction ID first if available
    if (refMode === "MOBILE_DATE") {
      const lookup = await portalApi.trackTransaction({
        trackingType: "MOBILE_NO",
        trackingValue: cleanMob,
        fromDate,
        toDate,
      });
      const firstMatch = lookup.ok ? lookup.data?.txnList?.[0] : null;
      if (firstMatch?.txnReferenceId) {
        effectiveTxnId = firstMatch.txnReferenceId;
      } else {
        const localMatch = transactions.find((t) => {
          const tMob =
            t.customerInfo?.customerMobile || t.inputParams?.[0]?.paramValue || "";
          const tDate = (t.createdAt || "").slice(0, 10);
          return tMob === cleanMob && tDate >= fromDate && tDate <= toDate;
        });
        if (localMatch?.txnRefId) effectiveTxnId = localMatch.txnRefId;
      }
    }

    const res = await portalApi.registerComplaint({
      complaintType,
      ...(effectiveTxnId ? { txnRefId: effectiveTxnId } : {}),
      ...(refMode === "MOBILE_DATE"
        ? { mobileNo: cleanMob, fromDate, toDate }
        : {}),
      complaintDisposition: disposition,
      complaintDesc: description.trim(),
    });
    setSubmitting(false);

    if (!res.ok || res.data.responseCode !== "000") {
      setBanner({
        type: "error",
        text:
          res.data.errorInfo?.[0]?.errorMessage ||
          res.data.error ||
          "Unable to register your complaint.",
      });
      return;
    }

    const cid = res.data.complaintId;
    const assigned = res.data.complaintAssigned || "CC AVENUE";
    setTrackId(cid);
    setDescription("");
    setRegisterResponse({
      complaintAssigned: assigned,
      complaintId: cid,
      txnRefId: res.data.txnRefId || effectiveTxnId || cleanMob,
      mobileNo: cleanMob,
      sentAt: new Date().toLocaleString("en-IN"),
    });
    setBanner({
      type: "success",
      text: `Complaint registered successfully! Complaint ID: ${cid}`,
    });
    await loadData();
  }

  async function handleTrack(e, idOverride) {
    if (e) e.preventDefault();
    const id = (idOverride || trackId).trim();
    if (!id) return;
    setBanner(null);
    setTracking(true);

    const res = await portalApi.trackComplaint(id, "Transaction");
    setTracking(false);

    const okCode =
      res.data?.complaintResponseCode === "000" ||
      res.data?.responseCode === "000";

    if (!res.ok || !okCode) {
      setTracked(null);
      setBanner({
        type: "error",
        text:
          res.data.errorInfo?.[0]?.errorMessage ||
          "No complaint found with that Complaint ID.",
      });
      return;
    }
    setTracked(res.data);
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-6 space-y-5">
      {/* Header Hero with SINGLE Bharat Connect Logo at Top-Right */}
      <div className="surface-card rounded-[22px] overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#111318] via-[#E40000] to-[#111318]" />
        <div className="p-5 sm:p-6 bg-white flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#E40000]">
              24×7 BHARAT CONNECT CARE
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111318]">
              {activeTab === "register"
                ? "Complaint Registration"
                : "Complaint Tracking"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg">
              {activeTab === "register"
                ? "Register a Transaction complaint using B-Connect Transaction ID or Mobile Number & Date Range."
                : "Track your Transaction complaint status using Complaint ID only."}
            </p>
            <div className="pt-2 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("register")}
                className={`rounded-lg px-3.5 py-1.5 font-bold transition-colors ${
                  activeTab === "register"
                    ? "bg-[#111318] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Complaint Registration
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("track")}
                className={`rounded-lg px-3.5 py-1.5 font-bold transition-colors ${
                  activeTab === "track"
                    ? "bg-[#111318] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Complaint Tracking
              </button>
            </div>
          </div>
          <div className="flex flex-col items-end shrink-0 self-end sm:self-start">
            <BharatConnectLogo
              variant="primary"
              className="h-10 sm:h-12 w-auto"
            />
          </div>
        </div>
      </div>

      {banner && (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
            banner.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {banner.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {activeTab === "register" ? (
        /* Screen (h): Complaint Registration — ONLY 4 input fields for Transaction Type */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Transaction Complaint Registration
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Fill the 4 fields below to register your Bharat Connect complaint.
              </p>
            </div>

            <form onSubmit={handleRaiseTicket} className="space-y-4">
              {/* Field 1: Type of Complaint (Transaction pre-selected radio) */}
              <div>
                <span className={LABEL_CLS}>1. Type of Complaint</span>
                <label className="inline-flex items-center gap-2 rounded-lg border border-[#E40000] bg-[#FEF2F2]/60 px-3.5 py-2 text-xs font-bold text-[#111318]">
                  <input
                    type="radio"
                    name="complaintType"
                    value="Transaction"
                    checked
                    readOnly
                    className="accent-[#E40000]"
                  />
                  Transaction
                </label>
              </div>

              {/* Field 2: B-Connect Transaction ID OR Mobile Number + Date Range */}
              <div className="space-y-2.5">
                <span className={LABEL_CLS}>
                  2. Transaction Reference <span className="text-rose-600">*</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  <label
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      refMode === "TXN_ID"
                        ? "border-[#E40000] bg-[#FEF2F2] text-[#E40000]"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="refMode"
                      checked={refMode === "TXN_ID"}
                      onChange={() => setRefMode("TXN_ID")}
                      className="accent-[#E40000]"
                    />
                    B-Connect Transaction Id
                  </label>
                  <label
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      refMode === "MOBILE_DATE"
                        ? "border-[#E40000] bg-[#FEF2F2] text-[#E40000]"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="refMode"
                      checked={refMode === "MOBILE_DATE"}
                      onChange={() => setRefMode("MOBILE_DATE")}
                      className="accent-[#E40000]"
                    />
                    Mobile No. &amp; Date Range
                  </label>
                </div>

                {refMode === "TXN_ID" ? (
                  <div>
                    <input
                      id="sup-txn"
                      list="my-txns-list"
                      value={txnRefId}
                      onChange={(e) => setTxnRefId(e.target.value)}
                      placeholder="Enter B-Connect Transaction Id (received in Pay Response)"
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
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label htmlFor="sup-mob" className={LABEL_CLS}>
                        Mobile Number *
                      </label>
                      <input
                        id="sup-mob"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobileNo}
                        onChange={(e) =>
                          setMobileNo(e.target.value.replace(/\D/g, "").slice(0, 10))
                        }
                        placeholder="10-digit mobile"
                        className={`${INPUT_CLS} font-mono`}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="sup-from" className={LABEL_CLS}>
                        From Date *
                      </label>
                      <input
                        id="sup-from"
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className={INPUT_CLS}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="sup-to" className={LABEL_CLS}>
                        To Date *
                      </label>
                      <input
                        id="sup-to"
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className={INPUT_CLS}
                        required
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Field 3: Complaint Disposition Dropdown (full multi-line display, no cropping) */}
              <div ref={dispRef} className="relative">
                <label htmlFor="sup-reason-btn" className={LABEL_CLS}>
                  3. Complaint Disposition <span className="text-rose-600">*</span>
                </label>
                <button
                  id="sup-reason-btn"
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={dispMenuOpen}
                  onClick={() => setDispMenuOpen((o) => !o)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-left text-xs sm:text-sm text-slate-900 hover:border-slate-400 focus:border-[#E40000] transition-colors flex items-start justify-between gap-2.5"
                >
                  <span className="leading-relaxed whitespace-normal break-words flex-1">
                    {disposition}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 shrink-0 mt-0.5 transition-transform ${
                      dispMenuOpen ? "rotate-180 text-[#E40000]" : ""
                    }`}
                  />
                </button>

                {dispMenuOpen && (
                  <ul
                    role="listbox"
                    aria-label="Complaint Dispositions"
                    className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl divide-y divide-slate-100"
                  >
                    {dispositionList.map((name) => {
                      const active = disposition === name;
                      return (
                        <li key={name} role="option" aria-selected={active}>
                          <button
                            type="button"
                            onClick={() => {
                              setDisposition(name);
                              setDispMenuOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed flex items-start justify-between gap-2.5 transition-colors ${
                              active
                                ? "bg-[#FEF2F2] text-[#E40000] font-semibold"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="whitespace-normal break-words flex-1">
                              {name}
                            </span>
                            {active && (
                              <Check className="h-4 w-4 text-[#E40000] shrink-0 mt-0.5" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Field 4: Complaint Description */}
              <div>
                <label htmlFor="sup-desc" className={LABEL_CLS}>
                  4. Complaint Description <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="sup-desc"
                  rows={3}
                  maxLength={255}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your transaction issue (max 255 characters)..."
                  className={INPUT_CLS}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#E40000] disabled:opacity-50 transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Registering..." : "Register Complaint"}
              </button>
            </form>
          </section>

          {/* Complaint Registration Response Page / Card */}
          <div className="lg:col-span-5 space-y-4">
            {registerResponse ? (
              <section className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-9 w-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Complaint Registration Response
                    </h2>
                    <p className="text-xs text-emerald-700 font-semibold">
                      Registered Successfully
                    </p>
                  </div>
                </div>

                <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs">
                  <div className="flex justify-between gap-3 py-3">
                    <dt className="font-mono font-semibold text-slate-500">
                      complaintAssigned
                    </dt>
                    <dd className="font-mono font-extrabold text-slate-900">
                      {registerResponse.complaintAssigned}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-3">
                    <dt className="font-mono font-semibold text-slate-500">
                      complaintId
                    </dt>
                    <dd className="font-mono font-extrabold text-[#E40000]">
                      {registerResponse.complaintId}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSmsModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <MessageSquareText className="h-3.5 w-3.5 text-[#E40000]" />
                    View Registration SMS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackId(registerResponse.complaintId);
                      setActiveTab("track");
                      handleTrack(null, registerResponse.complaintId);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#111318] hover:bg-[#E40000] px-3.5 py-2 text-xs font-bold text-white transition-colors"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Track Complaint
                  </button>
                </div>
              </section>
            ) : (
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 text-xs text-slate-600 space-y-2">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Complaint Registration Response
                </h2>
                <p className="leading-relaxed">
                  After submitting your complaint, your assigned{" "}
                  <span className="font-mono font-semibold text-slate-900">
                    complaintAssigned
                  </span>{" "}
                  and{" "}
                  <span className="font-mono font-semibold text-slate-900">
                    complaintId
                  </span>{" "}
                  will be displayed here along with your confirmation SMS.
                </p>
              </section>
            )}
          </div>
        </div>
      ) : (
        /* Screen (i): Complaint Tracking — Track ONLY by Complaint Type (Transaction) & Complaint ID */
        <div className="max-w-3xl space-y-4">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Track Transaction Complaint
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track complaint status using Complaint ID only.
              </p>
            </div>

            <form onSubmit={handleTrack} className="space-y-3.5">
              <div>
                <span className={LABEL_CLS}>Type of Complaint</span>
                <label className="inline-flex items-center gap-2 rounded-lg border border-[#E40000] bg-[#FEF2F2]/60 px-3.5 py-2 text-xs font-bold text-[#111318]">
                  <input
                    type="radio"
                    name="trackComplaintType"
                    value="Transaction"
                    checked
                    readOnly
                    className="accent-[#E40000]"
                  />
                  Transaction
                </label>
              </div>

              <div>
                <label htmlFor="track-cid" className={LABEL_CLS}>
                  Complaint ID <span className="text-rose-600">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="track-cid"
                    value={trackId}
                    onChange={(e) => setTrackId(e.target.value)}
                    placeholder="Enter Complaint ID (e.g. KK1483101989391)"
                    className={`${INPUT_CLS} font-mono`}
                    required
                  />
                  <button
                    type="submit"
                    disabled={tracking}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#111318] hover:bg-[#E40000] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shrink-0 transition-colors"
                  >
                    <Search className="h-3.5 w-3.5" />
                    {tracking ? "Tracking..." : "Track"}
                  </button>
                </div>
              </div>
            </form>

            {/* Required Transaction Complaint Tracking Response Fields */}
            {tracked && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Complaint Tracking Response
                </p>
                <dl className="divide-y divide-slate-200/70 rounded-lg bg-white border border-slate-200 px-3.5">
                  <div className="flex justify-between gap-3 py-2.5">
                    <dt className="font-mono font-semibold text-slate-500">
                      complaintAssigned
                    </dt>
                    <dd className="font-mono font-bold text-slate-900">
                      {tracked.complaintAssigned || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2.5">
                    <dt className="font-mono font-semibold text-slate-500">
                      complaintId
                    </dt>
                    <dd className="font-mono font-bold text-[#E40000]">
                      {tracked.complaintId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2.5">
                    <dt className="font-mono font-semibold text-slate-500">
                      complaintStatus
                    </dt>
                    <dd className="font-mono font-bold text-emerald-700">
                      {tracked.complaintStatus}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Recent Complaints ({complaints.length})
              </h2>
            </div>
            {complaints.length === 0 ? (
              <p className="p-5 text-xs sm:text-sm text-slate-500">
                No complaints registered yet.
              </p>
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
                      <p className="text-sm font-mono font-bold text-[#E40000]">
                        {c.complaintId}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {c.complaintDisposition}
                      </p>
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
      )}

      {/* Screen (k): Complaint Registration Successful SMS Preview Modal */}
      {showSmsModal && registerResponse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-[#E40000]" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Complaint Registration SMS
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSmsModal(false)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close SMS preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 bg-[#F4F6FB] space-y-3">
              <div className="text-center text-[11px] font-semibold text-slate-500">
                From:{" "}
                <span className="font-mono font-bold text-slate-800">
                  BH-BCONCT
                </span>{" "}
                · {registerResponse.sentAt}
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 p-4 text-xs sm:text-sm text-slate-800 leading-relaxed shadow-2xs">
                Dear Customer, your Bharat Connect complaint has been registered
                successfully.
                <br />
                <br />
                <strong>complaintId:</strong>{" "}
                <span className="font-mono">
                  {registerResponse.complaintId}
                </span>
                <br />
                <strong>complaintAssigned:</strong>{" "}
                <span className="font-mono">
                  {registerResponse.complaintAssigned}
                </span>
                <br />
                <strong>Reference:</strong>{" "}
                <span className="font-mono">{registerResponse.txnRefId}</span>
                <br />
                <br />
                You can track your complaint status anytime using your Complaint
                ID. Thank you.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
