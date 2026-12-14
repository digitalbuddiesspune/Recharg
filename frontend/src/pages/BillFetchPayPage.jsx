import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FileSearch, CreditCard, CheckCircle2, Receipt, AlertTriangle } from "lucide-react";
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

const PAYMENT_MODES = [
  "UPI",
  "Debit Card",
  "Credit Card",
  "Wallet",
  "Cash",
  "Prepaid Card",
  "Internet Banking",
  "Bharat QR",
  "AEPS",
  "Account Transfer",
];

const REMITTER_SAMPLES = {
  UPI: "customer@upi",
  "Debit Card": "4049|ICICI",
  "Credit Card": "1870|HDFC",
  Wallet: "Paytm|9876543210",
  Cash: "Cash Payment",
  "Prepaid Card": "4512|AXIS",
  "Internet Banking": "HDFC0002255|12345678",
  "Bharat QR": "merchant@upi",
  AEPS: "8080|123456",
  "Account Transfer": "SBIN0000001|000000000001",
};

export default function BillFetchPayPage({ meta, onRefreshMeta }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [billers, setBillers] = useState([]);
  const [billerId, setBillerId] = useState(searchParams.get("billerId") || "");
  const [flowType, setFlowType] = useState("B2C");
  const [initChannel, setInitChannel] = useState("INT");
  const [deviceInfo, setDeviceInfo] = useState({
    ip: "192.168.1.45",
    mac: "01-23-45-67-89-AB",
    imei: "356938035643809",
    os: "android",
    app: "recharg-bbps",
  });
  const [customerInfo, setCustomerInfo] = useState({
    customerMobile: "9892506507",
    customerEmail: "customer@recharg.in",
    customerAdhaar: "",
    customerPan: "",
  });
  const [paramValues, setParamValues] = useState({});
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [amountRupees, setAmountRupees] = useState(searchParams.get("amount") || "299");
  const [remitterInfo, setRemitterInfo] = useState({
    remitterName: "Ramesh Agrawal",
    paymentRefId: `PG${Date.now().toString().slice(-10)}`,
    paymentAccountInfo: "ramesh@upi",
  });
  const [simulateAwaited, setSimulateAwaited] = useState(false);

  const [fetchResult, setFetchResult] = useState(null);
  const [payResult, setPayResult] = useState(null);
  const [ccf1Calc, setCcf1Calc] = useState(null);
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingPay, setLoadingPay] = useState(false);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    bbpsApi.listBillers().then((res) => {
      if (res.ok && res.data.billers?.length) {
        setBillers(res.data.billers);
        setBillerId((prev) => prev || res.data.billers[0].billerId);
      }
    });
  }, []);

  const selectedBiller = useMemo(
    () => billers.find((b) => b.billerId === billerId) || null,
    [billers, billerId]
  );

  // Initialize dynamic biller input parameters when biller changes
  useEffect(() => {
    if (!selectedBiller) return;
    const defaults = {};
    (selectedBiller.billerInputParams || []).forEach((p) => {
      if (p.paramName.toLowerCase().includes("mobile")) defaults[p.paramName] = "9892506507";
      else if (p.values) defaults[p.paramName] = p.values.split(",")[0];
      else if (p.paramName.toLowerCase().includes("dob")) defaults[p.paramName] = "20/10/1998";
      else if (p.paramName.toLowerCase().includes("contribution")) defaults[p.paramName] = "1000";
      else if (p.paramName.toLowerCase().includes("last 4")) defaults[p.paramName] = "4049";
      else if (p.paramName.toLowerCase().includes("vehicle")) defaults[p.paramName] = "MH12AB1234";
      else if (p.minLength >= 10) defaults[p.paramName] = "1".repeat(p.minLength);
      else defaults[p.paramName] = "90883000";
    });
    setParamValues(defaults);
    setFetchResult(null);
    setPayResult(null);
    setBanner(null);
  }, [selectedBiller?.billerId]);

  // Live CCF1 preview whenever biller requires CCF1
  useEffect(() => {
    const amountPaise = Math.round(Number(amountRupees || 0) * 100);
    if (selectedBiller?.interchangeFeeCCF1?.feeCode === "CCF1" && amountPaise > 0) {
      bbpsApi
        .calculateCCF1({
          amountInPaise: amountPaise,
          flatFee: selectedBiller.interchangeFeeCCF1.flatFee,
          percentFee: selectedBiller.interchangeFeeCCF1.percentFee,
        })
        .then((res) => {
          if (res.ok) setCcf1Calc(res.data);
        });
    } else {
      setCcf1Calc(null);
    }
  }, [selectedBiller, amountRupees]);

  function handleModeChange(nextMode) {
    setPaymentMode(nextMode);
    setRemitterInfo((prev) => ({
      ...prev,
      paymentAccountInfo: REMITTER_SAMPLES[nextMode] || prev.paymentAccountInfo,
    }));
  }

  function buildInputParamsArray() {
    return (selectedBiller?.billerInputParams || []).map((p) => ({
      paramName: p.paramName,
      paramValue: paramValues[p.paramName] || "",
    }));
  }

  async function handleBillFetch(e) {
    e.preventDefault();
    if (!selectedBiller) return;
    setLoadingFetch(true);
    setBanner(null);
    setPayResult(null);

    const res = await bbpsApi.fetchBill({
      billerId: selectedBiller.billerId,
      agentDeviceInfo: { ...deviceInfo, initChannel },
      customerInfo,
      inputParams: buildInputParamsArray(),
    });
    setLoadingFetch(false);

    if (!res.ok || res.data.responseCode !== "000") {
      const msg = res.data.errorInfo?.map((er) => `${er.errorCode}: ${er.errorMessage}`).join(" | ") || res.data.error;
      setBanner({ type: "error", title: "Bill Fetch Failed", message: msg });
      return;
    }

    setFetchResult(res.data);
    if (res.data.billerResponse?.billAmount) {
      setAmountRupees((Number(res.data.billerResponse.billAmount) / 100).toFixed(2));
    }
    setBanner({
      type: "success",
      title: "Bill Fetched Successfully",
      message: `Bill #${res.data.billerResponse?.billNumber} • Amount: ${formatRupeesFromPaise(
        res.data.billerResponse?.billAmount
      )} • Request ID preserved for payment.`,
    });
  }

  async function handleBillPay(e) {
    e.preventDefault();
    if (!selectedBiller) return;
    setLoadingPay(true);
    setBanner(null);

    const amountPaise = Math.round(Number(amountRupees || 0) * 100);
    const res = await bbpsApi.payBill({
      requestId: fetchResult?.requestId || undefined,
      billerId: selectedBiller.billerId,
      flowType,
      agentDeviceInfo: { ...deviceInfo, initChannel },
      customerInfo,
      remitterInfo,
      inputParams: buildInputParamsArray(),
      billerResponse: fetchResult?.billerResponse || null,
      additionalInfo: fetchResult?.additionalInfo?.info || [],
      amountInfo: {
        amount: amountPaise,
        currency: "356",
        custConvFee: 0,
        CCF1: ccf1Calc?.finalCCF1Paise || 0,
      },
      paymentMethod: {
        paymentMode,
        quickPay: selectedBiller.billerFetchRequiremet === "MANDATORY" ? "N" : "Y",
        splitPay: "N",
      },
      simulateAwaited,
    });

    setLoadingPay(false);
    setPayResult(res.data);

    if (!res.ok || res.data.responseCode !== "000") {
      const msg = res.data.errorInfo?.map((er) => `${er.errorCode}: ${er.errorMessage}`).join(" | ") || res.data.error;
      setBanner({ type: "error", title: "Bill Payment Rejected", message: msg });
      return;
    }

    setBanner({
      type: "success",
      title: `Payment ${res.data.txnStatus} — ${res.data.txnRefId}`,
      message: `Approval Ref: ${res.data.approvalRefNumber} • Saved to MongoDB & debited from Deposit Ledger.`,
    });
    setRemitterInfo((prev) => ({ ...prev, paymentRefId: `PG${Date.now().toString().slice(-10)}` }));
    onRefreshMeta?.();
  }

  const isFetchMandatory = selectedBiller?.billerFetchRequiremet === "MANDATORY";
  const isCashPanRequired = paymentMode === "Cash" && Number(amountRupees || 0) >= 50000;
  const disabledCreditLoan =
    selectedBiller && ["Credit Card", "Loan Repayment"].includes(selectedBiller.billerCategory)
      ? meta?.creditLoanDisabledModes || ["Credit Card", "Wallet", "Prepaid Card"]
      : [];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Bill Fetch & Bill Payment API"
        subtitle="End-to-end BBPS checkout: dynamic MDM input parameters, Bill Fetch (same Request ID reuse), mandatory Remitter Info, RBI ₹50k Cash PAN rule, and CCF1."
        pageRef="Pages 22–45"
      />

      {banner && <AlertBanner {...banner} />}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Step 1 Fetch & Step 2 Payment Forms */}
        <div className="xl:col-span-7 space-y-4">
          <Card
            title="Step 1 — Biller, Device & Customer Details"
            subtitle="All fields validated against BillAvenue v2.8.7 specifications."
          >
            <form onSubmit={handleBillFetch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="select-biller" className={LABEL_CLS}>
                    Select Biller <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="select-biller"
                    value={billerId}
                    onChange={(e) => setBillerId(e.target.value)}
                    className={INPUT_CLS}
                    required
                  >
                    {billers.map((b) => (
                      <option key={b.billerId} value={b.billerId}>
                        {b.billerName} ({b.billerCategory}) — {b.billerId}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="init-channel" className={LABEL_CLS}>
                    Init Channel
                  </label>
                  <select
                    id="init-channel"
                    value={initChannel}
                    onChange={(e) => setInitChannel(e.target.value)}
                    className={INPUT_CLS}
                  >
                    {(meta?.initChannels || ["INT", "MOB", "AGT", "BSC"]).map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedBiller && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <Badge tone={isFetchMandatory ? "indigo" : "slate"}>
                    Fetch: {selectedBiller.billerFetchRequiremet}
                  </Badge>
                  <Badge tone="slate">Exactness: {selectedBiller.billerPaymentExactness}</Badge>
                  <Badge tone={selectedBiller.billerAdhoc ? "green" : "slate"}>
                    Adhoc: {selectedBiller.billerAdhoc ? "Yes" : "No"}
                  </Badge>
                  {selectedBiller.interchangeFeeCCF1?.feeCode === "CCF1" && (
                    <Badge tone="amber">CCF1 Mandatory</Badge>
                  )}
                </div>
              )}

              {/* Dynamic Biller Input Params */}
              {selectedBiller?.billerInputParams?.length > 0 && (
                <fieldset className="rounded-md border border-slate-200 p-3 space-y-2.5 bg-slate-50/50">
                  <legend className="px-1 text-xs font-semibold text-slate-700">
                    Biller Input Parameters (from MDM)
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedBiller.billerInputParams.map((p) => {
                      const fieldId = `param-${p.paramName.replace(/\W+/g, "-")}`;
                      const options = p.values ? p.values.split(",").map((v) => v.trim()) : null;
                      return (
                        <div key={p.paramName}>
                          <label htmlFor={fieldId} className={LABEL_CLS}>
                            {p.paramName} {!p.isOptional && <span className="text-rose-600">*</span>}
                          </label>
                          {options ? (
                            <select
                              id={fieldId}
                              value={paramValues[p.paramName] || ""}
                              onChange={(e) =>
                                setParamValues((prev) => ({ ...prev, [p.paramName]: e.target.value }))
                              }
                              required={!p.isOptional}
                              className={INPUT_CLS}
                            >
                              {options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id={fieldId}
                              type="text"
                              inputMode={p.dataType === "NUMERIC" ? "numeric" : "text"}
                              value={paramValues[p.paramName] || ""}
                              onChange={(e) =>
                                setParamValues((prev) => ({ ...prev, [p.paramName]: e.target.value }))
                              }
                              required={!p.isOptional}
                              minLength={p.minLength > 0 ? p.minLength : undefined}
                              maxLength={p.maxLength > 0 ? p.maxLength : undefined}
                              autoCorrect="off"
                              spellCheck={false}
                              className={`${INPUT_CLS} font-mono`}
                            />
                          )}
                          <p className="mt-0.5 text-xs text-slate-400">
                            {p.dataType} • {p.minLength}–{p.maxLength} chars
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {/* Agent Device Info (dynamic per channel) */}
              <fieldset className="rounded-md border border-slate-200 p-3 space-y-2.5">
                <legend className="px-1 text-xs font-semibold text-slate-700">
                  Agent Device Info ({initChannel})
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label htmlFor="dev-ip" className={LABEL_CLS}>IP Address *</label>
                    <input
                      id="dev-ip"
                      value={deviceInfo.ip}
                      onChange={(e) => setDeviceInfo((d) => ({ ...d, ip: e.target.value }))}
                      className={`${INPUT_CLS} font-mono`}
                      required
                    />
                  </div>
                  {(initChannel === "INT" || initChannel === "INTB" || initChannel === "AGT") && (
                    <div className="sm:col-span-2">
                      <label htmlFor="dev-mac" className={LABEL_CLS}>MAC Address *</label>
                      <input
                        id="dev-mac"
                        value={deviceInfo.mac}
                        onChange={(e) => setDeviceInfo((d) => ({ ...d, mac: e.target.value }))}
                        className={`${INPUT_CLS} font-mono`}
                        required
                      />
                    </div>
                  )}
                  {(initChannel === "MOB" || initChannel === "MOBB") && (
                    <>
                      <div>
                        <label htmlFor="dev-imei" className={LABEL_CLS}>IMEI *</label>
                        <input
                          id="dev-imei"
                          value={deviceInfo.imei}
                          onChange={(e) => setDeviceInfo((d) => ({ ...d, imei: e.target.value }))}
                          className={`${INPUT_CLS} font-mono`}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="dev-os" className={LABEL_CLS}>OS / App *</label>
                        <input
                          id="dev-os"
                          value={deviceInfo.os}
                          onChange={(e) => setDeviceInfo((d) => ({ ...d, os: e.target.value }))}
                          className={INPUT_CLS}
                          required
                        />
                      </div>
                    </>
                  )}
                </div>
              </fieldset>

              {/* Customer Info */}
              <fieldset className="rounded-md border border-slate-200 p-3 space-y-2.5">
                <legend className="px-1 text-xs font-semibold text-slate-700">Customer Info</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="cust-mobile" className={LABEL_CLS}>
                      Customer Mobile * <span className="text-slate-400 font-normal">(10 digits, 6–9)</span>
                    </label>
                    <input
                      id="cust-mobile"
                      type="text"
                      inputMode="numeric"
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      value={customerInfo.customerMobile}
                      onChange={(e) => setCustomerInfo((c) => ({ ...c, customerMobile: e.target.value }))}
                      className={`${INPUT_CLS} font-mono`}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="cust-email" className={LABEL_CLS}>Customer Email</label>
                    <input
                      id="cust-email"
                      type="email"
                      value={customerInfo.customerEmail}
                      onChange={(e) => setCustomerInfo((c) => ({ ...c, customerEmail: e.target.value }))}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label htmlFor="cust-pan" className={LABEL_CLS}>
                      Customer PAN {isCashPanRequired && <span className="text-rose-600">* (Mandatory Cash ≥ ₹50k)</span>}
                    </label>
                    <input
                      id="cust-pan"
                      type="text"
                      maxLength={10}
                      placeholder="ABCDE1234F"
                      value={customerInfo.customerPan}
                      onChange={(e) => setCustomerInfo((c) => ({ ...c, customerPan: e.target.value.toUpperCase() }))}
                      className={`${INPUT_CLS} font-mono uppercase`}
                      required={isCashPanRequired}
                    />
                  </div>
                  <div>
                    <label htmlFor="cust-aadhaar" className={LABEL_CLS}>Customer Aadhaar (optional, 12 chars)</label>
                    <input
                      id="cust-aadhaar"
                      type="text"
                      maxLength={12}
                      value={customerInfo.customerAdhaar}
                      onChange={(e) => setCustomerInfo((c) => ({ ...c, customerAdhaar: e.target.value }))}
                      className={`${INPUT_CLS} font-mono`}
                    />
                  </div>
                </div>
              </fieldset>

              {selectedBiller?.billerFetchRequiremet !== "NOT_SUPPORTED" && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-xs text-slate-500">
                    {isFetchMandatory
                      ? "Bill Fetch is MANDATORY for this biller before initiating payment."
                      : "Bill Fetch is OPTIONAL for this biller."}
                  </p>
                  <button type="submit" disabled={loadingFetch} className={BTN_SECONDARY}>
                    <FileSearch className="h-3.5 w-3.5" />
                    {loadingFetch ? "Fetching..." : "Fetch Bill"}
                  </button>
                </div>
              )}
            </form>
          </Card>

          {/* Step 2: Bill Payment & Mandatory Remitter Info */}
          <Card
            title="Step 2 — Remitter Info & Execute Bill Payment"
            subtitle="All amounts converted to paise per Page 7. Remitter Info is mandatory for every transaction (Page 23)."
          >
            <form onSubmit={handleBillPay} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="flow-type" className={LABEL_CLS}>Flow Type</label>
                  <select
                    id="flow-type"
                    value={flowType}
                    onChange={(e) => setFlowType(e.target.value)}
                    className={INPUT_CLS}
                  >
                    <option value="B2C">B2C (Customer)</option>
                    <option value="B2B">B2B (Enterprise/Agent)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="pay-mode" className={LABEL_CLS}>Payment Mode *</label>
                  <select
                    id="pay-mode"
                    value={paymentMode}
                    onChange={(e) => handleModeChange(e.target.value)}
                    className={INPUT_CLS}
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m} disabled={disabledCreditLoan.includes(m)}>
                        {m} {disabledCreditLoan.includes(m) ? "(Disabled)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pay-amount" className={LABEL_CLS}>
                    Amount (₹) * <span className="text-slate-400 font-normal">({Math.round(Number(amountRupees || 0) * 100)} paise)</span>
                  </label>
                  <input
                    id="pay-amount"
                    type="text"
                    inputMode="decimal"
                    value={amountRupees}
                    onChange={(e) => setAmountRupees(e.target.value)}
                    className={`${INPUT_CLS} font-mono`}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="rem-name" className={LABEL_CLS}>Remitter Name *</label>
                  <input
                    id="rem-name"
                    value={remitterInfo.remitterName}
                    onChange={(e) => setRemitterInfo((r) => ({ ...r, remitterName: e.target.value }))}
                    className={INPUT_CLS}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="rem-ref" className={LABEL_CLS}>PaymentRefId (PG Ref) *</label>
                  <input
                    id="rem-ref"
                    value={remitterInfo.paymentRefId}
                    onChange={(e) => setRemitterInfo((r) => ({ ...r, paymentRefId: e.target.value }))}
                    className={`${INPUT_CLS} font-mono`}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="rem-acct" className={LABEL_CLS}>Payment Account Info *</label>
                  <input
                    id="rem-acct"
                    value={remitterInfo.paymentAccountInfo}
                    onChange={(e) => setRemitterInfo((r) => ({ ...r, paymentAccountInfo: e.target.value }))}
                    placeholder={REMITTER_SAMPLES[paymentMode]}
                    className={`${INPUT_CLS} font-mono`}
                    required
                  />
                </div>
              </div>

              {ccf1Calc && (
                <div className="rounded-md border border-indigo-200 bg-indigo-50/70 p-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                  <span className="text-indigo-900">
                    <strong>CCF1 + 18% GST (Floor):</strong> {ccf1Calc.finalCCF1Paise} paise (₹{ccf1Calc.finalCCF1Rupees})
                  </span>
                  <span className="font-semibold text-indigo-950 tabular-nums">
                    Total Payable: ₹{ccf1Calc.totalPayableRupees}
                  </span>
                </div>
              )}

              {isCashPanRequired && !customerInfo.customerPan && (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  RBI Rule (Page 45): Cash payment ≥ ₹50,000 requires Customer PAN above, otherwise BBPS returns error E049.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateAwaited}
                    onChange={(e) => setSimulateAwaited(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 accent-indigo-600"
                  />
                  Simulate AWAITED status (for testing Push Notification webhook)
                </label>

                <button
                  type="submit"
                  disabled={loadingPay || (isFetchMandatory && !fetchResult)}
                  className={BTN_PRIMARY}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  {loadingPay
                    ? "Processing..."
                    : `Pay ₹${ccf1Calc ? ccf1Calc.totalPayableRupees : Number(amountRupees || 0).toFixed(2)}`}
                </button>
              </div>
              {isFetchMandatory && !fetchResult && (
                <p className="text-xs text-amber-700">
                  Fetch the bill in Step 1 first — BillAvenue requires reusing the Fetch Request ID for mandatory-fetch billers.
                </p>
              )}
            </form>
          </Card>
        </div>

        {/* Right: Live Fetched Bill & Payment Receipt */}
        <div className="xl:col-span-5 space-y-4">
          {fetchResult?.billerResponse && (
            <Card title="Fetched Bill Summary" right={<Badge tone="indigo">000 OK</Badge>}>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-slate-500">Customer Name</dt>
                  <dd className="font-semibold text-slate-900">{fetchResult.billerResponse.customerName || "NA"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Bill Amount</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">
                    {formatRupeesFromPaise(fetchResult.billerResponse.billAmount)}{" "}
                    <span className="font-normal text-slate-400">({fetchResult.billerResponse.billAmount}p)</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Bill Number</dt>
                  <dd className="font-mono text-slate-800">{fetchResult.billerResponse.billNumber}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Due Date</dt>
                  <dd className="font-mono text-slate-800">{fetchResult.billerResponse.dueDate || "NA"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500">Preserved Request ID (35 chars)</dt>
                  <dd className="font-mono text-indigo-700 break-all">{fetchResult.requestId}</dd>
                </div>
              </dl>
              {fetchResult.additionalInfo?.info?.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1">
                  <p className="text-xs font-medium text-slate-500">Additional Info</p>
                  {fetchResult.additionalInfo.info.map((item) => (
                    <div key={item.infoName} className="flex justify-between text-xs">
                      <span className="text-slate-500">{item.infoName}</span>
                      <span className="font-medium text-slate-800">{item.infoValue}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {payResult?.responseCode === "000" && (
            <Card
              title="BBPS Payment Receipt"
              right={
                <Badge tone={payResult.txnStatus === "AWAITED" ? "amber" : "green"}>
                  {payResult.txnStatus}
                </Badge>
              }
              className="border-emerald-200"
            >
              <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100 text-xs text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{payResult.txnRespType} • Code {payResult.responseCode}</span>
              </div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Txn Ref ID</dt>
                  <dd className="font-mono font-semibold text-slate-900">{payResult.txnRefId}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Approval Ref #</dt>
                  <dd className="font-mono text-slate-800">{payResult.approvalRefNumber}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Amount Paid</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">
                    {formatRupeesFromPaise(payResult.respAmount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Cust Conv Fee / CCF1</dt>
                  <dd className="font-mono text-slate-800">
                    {formatRupeesFromPaise(payResult.custConvFee)} ({payResult.custConvFee}p)
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Customer</dt>
                  <dd className="text-slate-800">{payResult.respCustomerName}</dd>
                </div>
                <div className="pt-1">
                  <dt className="text-slate-500">Request ID</dt>
                  <dd className="font-mono text-slate-700 break-all">{payResult.requestId}</dd>
                </div>
              </dl>

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/transaction-status?txnRefId=${payResult.txnRefId}`)}
                  className={BTN_SECONDARY}
                >
                  <Receipt className="h-3.5 w-3.5" />
                  Check Status
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/complaints?txnRefId=${payResult.txnRefId}`)}
                  className={BTN_SECONDARY}
                >
                  Raise Complaint
                </button>
              </div>
            </Card>
          )}

          <JsonPreview title="Bill Fetch Raw Payload" data={fetchResult} />
          <JsonPreview title="Bill Payment Raw Payload" data={payResult} />
        </div>
      </div>
    </div>
  );
}
