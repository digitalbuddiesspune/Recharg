import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  ShieldCheck,
  FileSearch,
  Printer,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Lock,
  ArrowRight,
  Loader2,
  Search,
  RotateCcw,
  ReceiptText,
  ChevronRight,
  Volume2,
  ArrowLeft,
  MessageSquareText,
  X,
  Download,
} from "lucide-react";
import {
  portalApi,
  SERVICE_CATEGORIES,
  formatRupeesFromPaise,
} from "../lib/api";
import { downloadBAssuredReceipt } from "../lib/downloadReceipt";
import CategoryIcon, { CATEGORY_ICON_STYLES } from "../components/CategoryIcon";
import OperatorLogo from "../components/OperatorLogo";
import {
  BharatConnectLogo,
  BAssuredLogo,
  playBharatConnectMogo,
} from "../components/BharatConnectMarks";

const CONSUMER_PAYMENT_MODES = [
  { id: "UPI", label: "UPI", hint: "VPA / UPI ID", placeholder: "yourname@upi" },
  { id: "Debit Card", label: "Debit Card", hint: "Last 4 | Bank", placeholder: "4049|ICICI" },
  { id: "Credit Card", label: "Credit Card", hint: "Last 4 | Bank", placeholder: "1870|HDFC" },
  { id: "Wallet", label: "Wallet", hint: "Wallet | Mobile", placeholder: "Paytm|9892506507" },
  { id: "Bharat QR", label: "Bharat QR", hint: "VPA / QR", placeholder: "merchant@upi" },
];

const QUICK_AMOUNTS = [200, 500, 1000, 2000, 5000];

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 hover:border-slate-400 transition-colors";
const LABEL_CLS = "block text-xs font-medium text-slate-700 mb-1";

export default function RechargePage({ onRefreshMeta }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [billers, setBillers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [recentTxns, setRecentTxns] = useState([]);

  const [activeCategory, setActiveCategory] = useState(
    searchParams.get("category") || "Mobile Prepaid"
  );
  const [selectedBillerId, setSelectedBillerId] = useState(
    searchParams.get("billerId") || ""
  );

  // Consumer form fields
  const [paramValues, setParamValues] = useState(() =>
    searchParams.get("mobile") ? { "Mobile Number": searchParams.get("mobile") } : {}
  );
  const [customerName, setCustomerName] = useState("Ramesh Agrawal");
  const [customerMobile, setCustomerMobile] = useState(
    searchParams.get("mobile") || ""
  );
  const [customerEmail, setCustomerEmail] = useState("ramesh@example.com");
  const [customerPan, setCustomerPan] = useState("");

  // Plans & amount
  const [planTab, setPlanTab] = useState("ALL");
  const [planSearch, setPlanSearch] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [expandedPlanId, setExpandedPlanId] = useState(null);
  const [amountRupees, setAmountRupees] = useState("299");

  // Payment method
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [paymentAccountInfo, setPaymentAccountInfo] = useState("ramesh@upi");

  // BBPS live API states
  const [fetchedBill, setFetchedBill] = useState(null);
  const [validationState, setValidationState] = useState(null);
  const [ccf1Data, setCcf1Data] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingValidate, setLoadingValidate] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [loadingPay, setLoadingPay] = useState(false);

  // Ordered NPCI flow steps: fetch (c) -> confirm (d) -> success (e) -> receipt (f) + SMS (j)
  const [flowStep, setFlowStep] = useState("fetch");
  const [selectedAmountOption, setSelectedAmountOption] = useState("FULL");
  const [showSmsModal, setShowSmsModal] = useState(false);

  // Mobile operator auto-detection state
  const [detectingOperator, setDetectingOperator] = useState(false);
  const [detectedOpInfo, setDetectedOpInfo] = useState(
    searchParams.get("circle") ? { circle: searchParams.get("circle") } : null
  );
  const lastLookedUpMobileRef = useRef("");
  const pendingMobileRef = useRef(searchParams.get("mobile") || "");
  const pendingCircleRef = useRef(searchParams.get("circle") || "");

  // Sync URL query params (when user clicks a navbar/sidebar link while already on /recharge)
  useEffect(() => {
    const urlCat = searchParams.get("category");
    const urlBiller = searchParams.get("billerId");
    const urlMob = searchParams.get("mobile");
    const urlCircle = searchParams.get("circle");
    if (urlCat && urlCat !== activeCategory) {
      setActiveCategory(urlCat);
      setSelectedBillerId(urlBiller || "");
    } else if (urlBiller && urlBiller !== selectedBillerId) {
      setSelectedBillerId(urlBiller);
    }
    if (urlMob) {
      pendingMobileRef.current = urlMob;
      setCustomerMobile(urlMob);
    }
    if (urlCircle) {
      pendingCircleRef.current = urlCircle;
    }
  }, [searchParams]);

  useEffect(() => {
    portalApi.listBillers().then((res) => {
      if (res.ok) setBillers(res.data.billers || []);
    });
    portalApi.listPlans({ status: "ACTIVE" }).then((res) => {
      if (res.ok) setPlans(res.data.plans || []);
    });
    portalApi.listTransactions(12).then((res) => {
      if (res.ok) setRecentTxns(res.data.transactions || []);
    });
  }, []);

  const categoryBillers = useMemo(
    () => billers.filter((b) => b.billerCategory === activeCategory),
    [billers, activeCategory]
  );

  const isMobilePrepaid = activeCategory === "Mobile Prepaid";

  const selectedBiller = useMemo(() => {
    if (selectedBillerId) {
      return categoryBillers.find((b) => b.billerId === selectedBillerId) || null;
    }
    // On Mobile Prepaid, wait for phone number auto-fetch (or manual pick) before selecting an operator
    if (isMobilePrepaid) return null;
    return categoryBillers[0] || null;
  }, [categoryBillers, selectedBillerId, isMobilePrepaid]);

  useEffect(() => {
    if (!isMobilePrepaid && selectedBiller && selectedBiller.billerId !== selectedBillerId) {
      setSelectedBillerId(selectedBiller.billerId);
    }
  }, [selectedBiller, isMobilePrepaid]);

  // Reset per-biller defaults when operator changes (preserving typed mobile & detected circle)
  useEffect(() => {
    if (!selectedBiller) {
      if (isMobilePrepaid) {
        setAmountRupees("");
        setSelectedPlanId(null);
      }
      return;
    }
    setParamValues((prev) => {
      const nextParams = {};
      const urlMobile = searchParams.get("mobile");
      const preservedMobile =
        pendingMobileRef.current || prev["Mobile Number"] || urlMobile || "";
      const preservedCircle = pendingCircleRef.current || "";

      (selectedBiller.billerInputParams || []).forEach((p) => {
        const lower = p.paramName.toLowerCase();
        if (lower.includes("mobile")) {
          nextParams[p.paramName] = preservedMobile;
        } else if (p.values) {
          const opts = p.values.split(",").map((v) => v.trim());
          const matchedCircle = opts.find(
            (o) => o.toLowerCase() === preservedCircle.toLowerCase()
          );
          nextParams[p.paramName] = matchedCircle || opts[0];
        } else if (lower.includes("dob")) {
          nextParams[p.paramName] = "20/10/1998";
        } else if (lower.includes("contribution")) {
          nextParams[p.paramName] = "1000";
        } else if (lower.includes("vehicle")) {
          nextParams[p.paramName] = "MH12AB1234";
        } else if (lower.includes("last 4")) {
          nextParams[p.paramName] = "4049";
        } else if (p.minLength >= 10) {
          nextParams[p.paramName] = "1".repeat(p.minLength);
        } else {
          nextParams[p.paramName] = "90883000";
        }
      });
      return nextParams;
    });
    setFetchedBill(null);
    setValidationState(null);
    setReceipt(null);
    setFlowStep("fetch");
    setSelectedAmountOption("FULL");
    setErrorMsg("");
    setPlanTab("ALL");
    setPlanSearch("");
    setSelectedPlanId(null);

    const bPlans = plans.filter((p) => p.billerId === selectedBiller.billerId && p.status === "ACTIVE");
    if (bPlans.length > 0) {
      setSelectedPlanId(bPlans[0].planId);
      setAmountRupees(String(bPlans[0].amountInRupees));
    } else if (selectedBiller.billerFetchRequiremet === "MANDATORY") {
      setAmountRupees("");
    } else {
      setAmountRupees("500");
    }

    if (
      ["Credit Card", "Loan Repayment"].includes(selectedBiller.billerCategory) &&
      ["Credit Card", "Wallet"].includes(paymentMode)
    ) {
      setPaymentMode("UPI");
      setPaymentAccountInfo("ramesh@upi");
    }
  }, [selectedBiller?.billerId, plans.length]);

  // Auto-detect Telecom Operator & Circle when user enters 10-digit mobile on Mobile Prepaid
  const currentMobileParam = paramValues["Mobile Number"] || "";
  useEffect(() => {
    if (!isMobilePrepaid) {
      setDetectedOpInfo(null);
      lastLookedUpMobileRef.current = "";
      return;
    }
    const digits = String(currentMobileParam).replace(/\D/g, "");
    if (digits.length < 10) {
      setDetectedOpInfo(null);
      lastLookedUpMobileRef.current = "";
      setSelectedBillerId("");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(digits) || lastLookedUpMobileRef.current === digits) return;

    let cancelled = false;
    lastLookedUpMobileRef.current = digits;
    pendingMobileRef.current = digits;
    setDetectingOperator(true);

    portalApi.lookupOperator(digits).then((res) => {
      if (cancelled) return;
      setDetectingOperator(false);
      if (res.ok && res.data.found) {
        pendingCircleRef.current = res.data.circle || "";
        setDetectedOpInfo({
          operator: res.data.operator,
          operatorFullName: res.data.operatorFullName || res.data.operator,
          circle: res.data.circle,
          circleFullName: res.data.circleFullName || res.data.circle,
          billerId: res.data.billerId,
        });
        setCustomerMobile(digits);
        setSelectedBillerId(res.data.billerId);

        setParamValues((prev) => {
          const next = { ...prev, "Mobile Number": digits };
          if (res.data.circle) {
            if ("Location" in next) next.Location = res.data.circle;
            if ("Circle" in next) next.Circle = res.data.circle;
          }
          return next;
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isMobilePrepaid, currentMobileParam]);

  // Live convenience fee (CCF1) calculation for categories that mandate it
  useEffect(() => {
    const amtPaise = Math.round(Number(amountRupees || 0) * 100);
    if (selectedBiller?.interchangeFeeCCF1?.feeCode === "CCF1" && amtPaise > 0) {
      portalApi
        .calculateCCF1({
          amountInPaise: amtPaise,
          flatFee: selectedBiller.interchangeFeeCCF1.flatFee,
          percentFee: selectedBiller.interchangeFeeCCF1.percentFee,
        })
        .then((res) => {
          if (res.ok) setCcf1Data(res.data);
        });
    } else {
      setCcf1Data(null);
    }
  }, [selectedBiller, amountRupees]);

  const billerPlans = useMemo(
    () => plans.filter((p) => p.billerId === selectedBiller?.billerId && p.status === "ACTIVE"),
    [plans, selectedBiller?.billerId]
  );

  const planCategories = useMemo(
    () => ["ALL", ...Array.from(new Set(billerPlans.map((p) => p.categoryType)))],
    [billerPlans]
  );

  const visiblePlans = useMemo(() => {
    const q = planSearch.trim().toLowerCase();
    return billerPlans.filter((p) => {
      const matchTab = planTab === "ALL" || p.categoryType === planTab;
      const matchSearch =
        !q ||
        String(p.amountInRupees).includes(q) ||
        (p.categoryType || "").toLowerCase().includes(q) ||
        (p.categorySubType || "").toLowerCase().includes(q) ||
        (p.planDesc || "").toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [billerPlans, planTab, planSearch]);

  const categoryRecentTxns = useMemo(() => {
    const sameCat = recentTxns.filter((t) => t.billerCategory === activeCategory);
    return (sameCat.length > 0 ? sameCat : recentTxns).slice(0, 5);
  }, [recentTxns, activeCategory]);

  function selectCategory(catKey) {
    setActiveCategory(catKey);
    setSelectedBillerId("");
    setDetectedOpInfo(null);
    lastLookedUpMobileRef.current = "";
    pendingMobileRef.current = "";
    pendingCircleRef.current = "";
    setParamValues({});
    setSearchParams({ category: catKey });
  }

  function buildInputParams() {
    return (selectedBiller?.billerInputParams || []).map((p) => ({
      paramName: p.paramName,
      paramValue: String(paramValues[p.paramName] || "").trim(),
    }));
  }

  async function handleFetchBill() {
    if (!selectedBiller) return;
    setLoadingFetch(true);
    setErrorMsg("");

    const res = await portalApi.fetchBill({
      billerId: selectedBiller.billerId,
      agentDeviceInfo: { initChannel: "INT", ip: "192.168.1.45", mac: "01-23-45-67-89-AB" },
      customerInfo: { customerMobile, customerEmail, customerPan },
      inputParams: buildInputParams(),
    });
    setLoadingFetch(false);

    if (!res.ok || res.data.responseCode !== "000") {
      setErrorMsg(res.data.errorInfo?.[0]?.errorMessage || "Unable to fetch bill. Please check your details.");
      return;
    }

    setFetchedBill(res.data);
    setSelectedAmountOption("FULL");
    if (res.data.billerResponse?.customerName) {
      setCustomerName(res.data.billerResponse.customerName);
    }
    if (res.data.billerResponse?.billAmount) {
      setAmountRupees((Number(res.data.billerResponse.billAmount) / 100).toFixed(2));
    }
  }

  async function handleVerifyAccount() {
    if (!selectedBiller) return;
    setLoadingValidate(true);
    setErrorMsg("");

    const res = await portalApi.validateAccount({
      billerId: selectedBiller.billerId,
      inputParams: buildInputParams(),
    });
    setLoadingValidate(false);

    if (!res.ok || res.data.responseCode !== "000") {
      setValidationState({ ok: false, message: res.data.complianceReason || "Could not verify account." });
      setErrorMsg(res.data.complianceReason || "Account verification failed.");
      return;
    }
    setValidationState({
      ok: true,
      approvalRefNo: res.data.approvalRefNo,
      message: "Account verified",
    });
  }

  async function handleRefreshPlans() {
    if (!selectedBiller) return;
    setLoadingPlans(true);
    const res = await portalApi.pullPlans([selectedBiller.billerId]);
    setLoadingPlans(false);
    if (res.ok && res.data.planDetails?.length) {
      const updated = await portalApi.listPlans({ status: "ACTIVE" });
      if (updated.ok) setPlans(updated.data.plans || []);
    }
  }

  function handleProceedToConfirm(e) {
    e.preventDefault();
    if (!selectedBiller) return;
    setErrorMsg("");
    const amtNum = Number(amountRupees);
    if (!Number.isFinite(amtNum) || amtNum <= 0) {
      setErrorMsg("Please enter a valid recharge/bill amount or select a plan.");
      return;
    }
    if (isFetchMandatory && !fetchedBill) {
      setErrorMsg("Please fetch your bill before proceeding to confirmation.");
      return;
    }
    setFlowStep("confirm");
  }

  async function handlePay(e) {
    if (e) e.preventDefault();
    if (!selectedBiller) return;
    setErrorMsg("");

    const amtNum = Number(amountRupees);
    if (!Number.isFinite(amtNum) || amtNum <= 0) {
      setErrorMsg("Please enter a valid recharge/bill amount or select a plan.");
      return;
    }

    setLoadingPay(true);

    if (selectedBiller.billerSupportBillValidation === "MANDATORY" && !validationState?.ok) {
      const valRes = await portalApi.validateAccount({
        billerId: selectedBiller.billerId,
        inputParams: buildInputParams(),
      });
      if (!valRes.ok || valRes.data.responseCode !== "000") {
        setLoadingPay(false);
        setErrorMsg(valRes.data.complianceReason || "Account validation failed. Please verify your details.");
        return;
      }
      setValidationState({ ok: true, approvalRefNo: valRes.data.approvalRefNo, message: "Verified" });
    }

    const amountPaise = Math.round(amtNum * 100);
    const res = await portalApi.payBill({
      requestId: fetchedBill?.requestId || undefined,
      billerId: selectedBiller.billerId,
      flowType: "B2C",
      agentDeviceInfo: { initChannel: "INT", ip: "192.168.1.45", mac: "01-23-45-67-89-AB" },
      customerInfo: { customerMobile, customerEmail, customerPan },
      remitterInfo: {
        remitterName: customerName.trim() || "Customer",
        paymentRefId: `PAY${Date.now().toString().slice(-10)}`,
        paymentAccountInfo: paymentAccountInfo.trim(),
      },
      inputParams: buildInputParams(),
      billerResponse: fetchedBill?.billerResponse || null,
      additionalInfo: fetchedBill?.additionalInfo?.info || [],
      amountInfo: {
        amount: amountPaise,
        currency: "356",
        custConvFee: 0,
        CCF1: ccf1Data?.finalCCF1Paise || 0,
      },
      paymentMethod: {
        paymentMode,
        quickPay: selectedBiller.billerFetchRequiremet === "MANDATORY" ? "N" : "Y",
        splitPay: "N",
      },
    });

    setLoadingPay(false);
    if (!res.ok || res.data.responseCode !== "000") {
      setErrorMsg(
        res.data.errorInfo?.map((er) => er.errorMessage).join(" • ") ||
          res.data.error ||
          "Payment could not be completed."
      );
      return;
    }

    const ccfTotalPaise = Number(
      res.data.custConvFee || ccf1Data?.finalCCF1Paise || 0
    );
    const gstPaise = ccf1Data
      ? Math.round(
          Math.max(
            0,
            Number(ccf1Data.finalCCF1Rupees || 0) -
              Number(ccf1Data.baseCCF1Rupees || 0)
          ) * 100
        )
      : 0;
    const baseCcfPaise = Math.max(0, ccfTotalPaise - gstPaise);

    // Stage 3: Play Bharat Connect MOGO sonic branding at the exact moment B Assured appears
    playBharatConnectMogo();

    setReceipt({
      ...res.data,
      billerName: selectedBiller.billerName,
      billerCategory: selectedBiller.billerCategory,
      billerId: selectedBiller.billerId,
      paymentMode,
      paymentChannel: "INT",
      registeredMobile: customerMobile || paramValues["Mobile Number"] || "—",
      billNumber:
        fetchedBill?.billerResponse?.billNumber || res.data.respBillNumber || "—",
      billDate:
        fetchedBill?.billerResponse?.billDate || res.data.respBillDate || "—",
      billPeriod:
        fetchedBill?.billerResponse?.billPeriod || res.data.respBillPeriod || "—",
      dueDate:
        fetchedBill?.billerResponse?.dueDate || res.data.respDueDate || "—",
      customerNumber:
        Object.values(paramValues).find((v) => String(v || "").trim()) ||
        customerMobile ||
        "—",
      ccfTotalPaise,
      baseCcfPaise,
      gstPaise,
      txnStatus: "SUCCESS",
      paidAt: new Date().toLocaleString("en-IN"),
    });
    setFlowStep("success_splash");
    portalApi.listTransactions(12).then((tRes) => {
      if (tRes.ok) setRecentTxns(tRes.data.transactions || []);
    });
    onRefreshMeta?.();
  }

  // Transition from 3-second Post-Payment Confirmation screen to full payment details
  useEffect(() => {
    if (flowStep !== "success_splash") return undefined;
    const timer = setTimeout(() => {
      setFlowStep("success");
    }, 3000);
    return () => clearTimeout(timer);
  }, [flowStep]);

  // Smoothly scroll to top whenever screen step changes (c -> d -> e -> f)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [flowStep]);

  const isFetchMandatory = selectedBiller?.billerFetchRequiremet === "MANDATORY";
  const isCreditCardBiller = selectedBiller?.billerCategory === "Credit Card";
  const totalPayableRupees = ccf1Data
    ? ccf1Data.totalPayableRupees
    : Number(amountRupees || 0);
  const ccfRupees = ccf1Data ? Number(ccf1Data.finalCCF1Rupees || 0) : 0;
  const primaryCustomerNumber =
    Object.values(paramValues).find((v) => String(v || "").trim()) ||
    customerMobile ||
    "—";

  const amountOptionsList = useMemo(() => {
    const br = fetchedBill?.billerResponse;
    if (!br) return [];
    const opts = [
      {
        key: "FULL",
        label: "Bill Amount (Full Due)",
        paise: Number(br.billAmount || 0),
      },
    ];
    (br.amountOptions || []).forEach((opt, i) => {
      opts.push({
        key: `OPT_${i}`,
        label: opt.amountName || `Option ${i + 1}`,
        paise: Number(opt.amountValue || 0),
      });
    });
    return opts;
  }, [fetchedBill]);

  // Helper: Payment Successful SMS Modal (Screen j)
  const renderSmsModal = () => {
    if (!showSmsModal || !receipt) return null;
    const totalPaise =
      Number(receipt.respAmount || 0) +
      Number(receipt.ccfTotalPaise ?? receipt.custConvFee ?? 0);
    return (
      <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-[#E40000]" />
              <h3 className="text-sm font-extrabold text-slate-900">
                Payment Successful SMS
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
              From: <span className="font-mono font-bold text-slate-800">BH-BCONCT</span> · To:{" "}
              <span className="font-mono">+91 {receipt.registeredMobile}</span>
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 p-4 text-xs sm:text-sm text-slate-800 leading-relaxed shadow-2xs">
              Dear Customer, your Bharat Connect payment of{" "}
              <strong>{formatRupeesFromPaise(totalPaise)}</strong> towards{" "}
              <strong>{receipt.billerName}</strong> ({receipt.customerNumber}) is{" "}
              <strong className="text-emerald-700">SUCCESSFUL</strong> on {receipt.paidAt}.
              <br />
              <br />
              <strong>B-Connect Txn ID:</strong>{" "}
              <span className="font-mono">{receipt.txnRefId}</span>
              <br />
              <strong>Approval Ref:</strong>{" "}
              <span className="font-mono">{receipt.approvalRefNumber || "—"}</span>
              <br />
              <strong>CCF:</strong>{" "}
              {formatRupeesFromPaise(receipt.ccfTotalPaise ?? receipt.custConvFee ?? 0)}
              <br />
              <br />
              Thank you for paying with Recharg.
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Screen (d): Bill Confirmation (single Bharat Connect logo top-right)
  if (flowStep === "confirm" && selectedBiller) {
    const br = fetchedBill?.billerResponse;
    return (
      <div className="w-full px-4 sm:px-6 lg:px-24 py-6">
        <div className="max-w-3xl mx-auto surface-card rounded-2xl bg-white overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#111318] via-[#E40000] to-[#111318]" />
          <div className="p-5 sm:p-7 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setFlowStep("fetch")}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#E40000]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Bill Fetch
                </button>
                <h1 className="text-lg sm:text-xl font-extrabold text-[#111318]">
                  Bill Confirmation
                </h1>
                <p className="text-xs text-slate-500">
                  Please review your bill and payment details before confirming.
                </p>
              </div>
              <BharatConnectLogo variant="primary" className="h-10 sm:h-11 w-auto shrink-0" />
            </div>

            {errorMsg && (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <OperatorLogo billerId={selectedBiller.billerId} name={selectedBiller.billerName} size="md" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500">{selectedBiller.billerCategory}</p>
                <p className="text-sm sm:text-base font-extrabold text-slate-900 truncate">{selectedBiller.billerName}</p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Biller Name</dt>
                <dd className="font-semibold text-slate-900 text-right">{selectedBiller.billerName}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Customer Name</dt>
                <dd className="font-semibold text-slate-900 text-right">{br?.customerName || customerName}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Customer Number</dt>
                <dd className="font-mono font-semibold text-slate-900 text-right">{primaryCustomerNumber}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Bill Number</dt>
                <dd className="font-mono text-slate-800 text-right">{br?.billNumber || "—"}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Bill Date</dt>
                <dd className="font-mono text-slate-800 text-right">{br?.billDate || "—"}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Bill Period</dt>
                <dd className="text-slate-800 text-right">{br?.billPeriod || "—"}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Due Date</dt>
                <dd className="font-mono font-semibold text-rose-700 text-right">{br?.dueDate || "—"}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Payment Mode</dt>
                <dd className="font-semibold text-slate-900 text-right">{paymentMode}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Payment Account</dt>
                <dd className="font-mono text-slate-800 text-right">{paymentAccountInfo}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Receipt Mobile</dt>
                <dd className="font-mono text-slate-800 text-right">{customerMobile || "—"}</dd>
              </div>
            </dl>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Bill Amount</span>
                <span className="font-mono font-bold text-slate-900">₹{Number(amountRupees || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Customer Convenience Fees (CCF)</span>
                <span className="font-mono font-bold text-slate-900">₹{ccfRupees.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-extrabold text-[#111318]">Total Amount Payable</span>
                <span className="font-mono font-black text-[#E40000]">₹{Number(totalPayableRupees || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setFlowStep("fetch")}
                disabled={loadingPay}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Edit Details
              </button>
              <button
                type="button"
                onClick={handlePay}
                disabled={loadingPay}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#111318] hover:bg-[#E40000] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white disabled:opacity-50 transition-colors"
              >
                <Lock className="h-3.5 w-3.5" />
                {loadingPay ? "Processing Payment..." : `Confirm & Pay ₹${Number(totalPayableRupees || 0).toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Stage 3 Post-Payment Confirmation screen (3-second Confirmation Page with larger B Assured logo)
  if (receipt && flowStep === "success_splash") {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-24 py-6">
        <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm min-h-[420px] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2.5 min-w-0">
              <OperatorLogo billerId={receipt.billerId} name={receipt.billerName} size="sm" />
              <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                {receipt.billerName}
              </span>
            </div>
            <BAssuredLogo variant="primary" className="h-16 w-auto shrink-0" />
          </div>

          <div className="py-8 flex flex-col items-center justify-center text-center gap-6">
            <p className="text-xs font-bold tracking-widest uppercase text-slate-800">
              CONFIRMATION PAGE
            </p>
            <span className="h-28 w-28 rounded-full border-[5px] border-[#00AA00] bg-white flex items-center justify-center">
              <CheckCircle2 className="h-14 w-14 text-[#00AA00]" strokeWidth={2.5} />
            </span>
            <div className="rounded-full bg-[#F26727] px-7 py-2.5 text-sm sm:text-base font-black tracking-wide text-white uppercase">
              PAYMENT SUCCESSFUL
            </div>
          </div>

          <div className="h-2" />
        </div>
      </div>
    );
  }

  // Screen (e): Bill Payment Successful (Biller logo top-left, B Assured logo top-right on pure white)
  if (receipt && flowStep === "success") {
    const billAmountPaise = Number(receipt.respAmount || 0);
    const ccfTotalPaise = Number(receipt.ccfTotalPaise ?? receipt.custConvFee ?? 0);
    const grandTotalPaise = billAmountPaise + ccfTotalPaise;

    return (
      <div className="w-full px-4 sm:px-6 lg:px-24 py-6">
        {/* Bill Payment Successful card with Biller logo top-left & B Assured logo top-right */}
        <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3 min-w-0">
              <OperatorLogo billerId={receipt.billerId} name={receipt.billerName} size="md" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500">{receipt.billerCategory}</p>
                <p className="text-sm sm:text-base font-extrabold text-slate-900 truncate">{receipt.billerName}</p>
              </div>
            </div>
            <BAssuredLogo variant="primary" className="h-16 w-auto shrink-0" />
          </div>

          <div className="text-center space-y-3 py-2">
            <span className="mx-auto h-14 w-14 rounded-full bg-emerald-600 text-white flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Bill Payment Successful
            </h1>
            <p className="text-xs text-slate-500">{receipt.paidAt}</p>
            <p className="text-3xl font-black text-emerald-700 tabular-nums">
              {formatRupeesFromPaise(grandTotalPaise)}
            </p>
            <div className="inline-flex rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
              STATUS: SUCCESS
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Connection Number</span>
              <span className="font-mono font-semibold text-slate-900">{receipt.customerNumber}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Category</span>
              <span className="font-semibold text-slate-800">{receipt.billerCategory}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Operator</span>
              <span className="font-semibold text-slate-800">{receipt.billerName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Txn Ref ID</span>
              <span className="font-mono font-semibold text-slate-800">{receipt.approvalRefNumber || "—"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Mobile Number</span>
              <span className="font-mono text-slate-800">{receipt.registeredMobile || "—"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Bill Number</span>
              <span className="font-mono text-slate-800">{receipt.billNumber || "NA"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">B-Connect Txn ID</span>
              <span className="font-mono font-bold text-slate-900">{receipt.txnRefId}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Transaction Time</span>
              <span className="text-slate-800">{receipt.paidAt}</span>
            </div>
            <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between gap-2">
              <span className="text-slate-500">Amount</span>
              <span className="tabular-nums font-semibold text-slate-900">{formatRupeesFromPaise(billAmountPaise)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Customer Convenience Fee</span>
              <span className="tabular-nums text-slate-800">{formatRupeesFromPaise(ccfTotalPaise)}</span>
            </div>
            <div className="mt-2 rounded-lg bg-slate-100 border border-slate-200 px-3 py-2.5 flex justify-between gap-2 text-sm font-black text-slate-900">
              <span>Total Payment</span>
              <span className="tabular-nums">{formatRupeesFromPaise(grandTotalPaise)}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setFlowStep("receipt")}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#111318] hover:bg-[#E40000] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition-colors"
            >
              <ReceiptText className="h-4 w-4" />
              View Bill Receipt
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => downloadBAssuredReceipt(receipt)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-[#E40000]" />
                Download Receipt
              </button>
              <button
                type="button"
                onClick={() => setShowSmsModal(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <MessageSquareText className="h-3.5 w-3.5 text-[#E40000]" />
                View Payment SMS
              </button>
              <button
                type="button"
                onClick={() => playBharatConnectMogo()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#E40000]" />
                Replay Chime
              </button>
            </div>
            <Link
              to="/categories"
              className="block text-center text-xs font-bold text-[#E40000] hover:underline pt-1"
            >
              Pay Another Bill →
            </Link>
          </div>
        </div>
        {renderSmsModal()}
      </div>
    );
  }

  // Screen (f): Bill Receipt — Digital & 210mm Print Receipt (Biller logo top-left, B Assured logo top-right on pure white)
  if (receipt && flowStep === "receipt") {
    const billAmountPaise = Number(receipt.respAmount || 0);
    const ccfTotalPaise = Number(receipt.ccfTotalPaise ?? receipt.custConvFee ?? 0);
    const gstPaise = Number(receipt.gstPaise || 0);
    const baseCcfPaise = Number(
      receipt.baseCcfPaise ?? Math.max(0, ccfTotalPaise - gstPaise)
    );
    const grandTotalPaise = billAmountPaise + ccfTotalPaise;

    return (
      <div className="w-full px-4 sm:px-6 lg:px-24 py-6">
        <div className="receipt-print-sheet max-w-4xl mx-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
          {/* Bill Receipt card header: Biller Logo (Top-Left, 12mm print) & B Assured Logo (Top-Right, 30mm print) */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 bg-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="receipt-biller-logo shrink-0 flex items-center justify-center">
                <OperatorLogo
                  billerId={receipt.billerId}
                  name={receipt.billerName}
                  size="md"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {receipt.billerCategory}
                </p>
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  {receipt.billerName}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bill Receipt &amp; Payment Confirmation
                </p>
              </div>
            </div>

            <div className="shrink-0 flex flex-col items-end">
              <BAssuredLogo
                variant="primary"
                className="h-16 w-auto receipt-bassured-logo"
              />
            </div>
          </div>

          {/* Payment Successful Status Row */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-base sm:text-lg font-extrabold text-slate-900">
                    Payment Successful
                  </p>
                  <span className="rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    {receipt.txnStatus || "SUCCESS"}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Transaction Date &amp; Time: <span className="font-medium text-slate-800">{receipt.paidAt}</span>
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Amount Paid
              </p>
              <p className="text-2xl font-black text-emerald-700 tabular-nums">
                {formatRupeesFromPaise(grandTotalPaise)}
              </p>
            </div>
          </div>

          {/* Complete Bharat Connect Digital Receipt Details */}
          <div className="space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Bharat Connect Receipt Details
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">B-Connect Txn ID</dt>
                <dd className="font-mono font-bold text-slate-900 text-right">{receipt.txnRefId}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Approval Ref No.</dt>
                <dd className="font-mono font-semibold text-slate-800 text-right">{receipt.approvalRefNumber || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Biller Name</dt>
                <dd className="font-semibold text-slate-900 text-right">{receipt.billerName}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Customer Name</dt>
                <dd className="font-semibold text-slate-800 text-right">{receipt.respCustomerName || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Registered Mobile No.</dt>
                <dd className="font-mono text-slate-800 text-right">{receipt.registeredMobile}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Bill Number</dt>
                <dd className="font-mono text-slate-800 text-right">{receipt.billNumber}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Bill Date</dt>
                <dd className="font-mono text-slate-800 text-right">{receipt.billDate}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Bill Period</dt>
                <dd className="text-slate-800 text-right">{receipt.billPeriod || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Bill Due Date</dt>
                <dd className="font-mono text-slate-800 text-right">{receipt.dueDate}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Payment Mode</dt>
                <dd className="font-semibold text-slate-800 text-right">{receipt.paymentMode}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Payment Channel</dt>
                <dd className="font-mono font-semibold text-slate-800 text-right">{receipt.paymentChannel || "INT"}</dd>
              </div>
              {(receipt.inputParams?.input || []).map((inp) => (
                <div key={inp.paramName} className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                  <dt className="text-slate-500">{inp.paramName}</dt>
                  <dd className="font-mono font-semibold text-slate-800 text-right">{inp.paramValue}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* 210mm Paper & Online Payment Summary Table (Mandatory Txn ID, CCF & GST columns) */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th scope="col" className="px-3.5 py-2.5 font-bold">B-Connect Txn ID</th>
                  <th scope="col" className="px-3.5 py-2.5 font-bold text-right">Bill Amount</th>
                  <th scope="col" className="px-3.5 py-2.5 font-bold text-right">Consumer Convenience Fee (CCF)</th>
                  <th scope="col" className="px-3.5 py-2.5 font-bold text-right">GST</th>
                  <th scope="col" className="px-3.5 py-2.5 font-bold text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white text-slate-900">
                  <td className="px-3.5 py-3 font-mono font-bold">{receipt.txnRefId}</td>
                  <td className="px-3.5 py-3 text-right tabular-nums">{formatRupeesFromPaise(billAmountPaise)}</td>
                  <td className="px-3.5 py-3 text-right tabular-nums">{formatRupeesFromPaise(baseCcfPaise)}</td>
                  <td className="px-3.5 py-3 text-right tabular-nums">{formatRupeesFromPaise(gstPaise)}</td>
                  <td className="px-3.5 py-3 text-right font-extrabold text-emerald-700 tabular-nums">
                    {formatRupeesFromPaise(grandTotalPaise)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Actions Row (hidden on paper print) */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFlowStep("success")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button
                type="button"
                onClick={() => downloadBAssuredReceipt(receipt)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-[#E40000]" />
                Download Receipt
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Receipt (210mm)
              </button>
              <button
                type="button"
                onClick={() => setShowSmsModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <MessageSquareText className="h-3.5 w-3.5 text-[#E40000]" />
                Payment SMS
              </button>
              <Link
                to={`/support?txnRefId=${receipt.txnRefId}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Need Help?
              </Link>
            </div>

            <button
              type="button"
              onClick={() => {
                setReceipt(null);
                setFetchedBill(null);
                setFlowStep("fetch");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#111318] hover:bg-[#E40000] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors"
            >
              Another Recharge
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        {renderSmsModal()}
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-5 space-y-4">
      {/* Screen (c): Bill Fetch — SINGLE Bharat Connect logo at top-right of screen */}
      <div className="surface-card rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-x-auto flex-1 min-w-0">
          <Link
            to="/categories"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#E40000] hover:text-[#E40000] px-2.5 py-1.5 text-xs font-bold text-slate-700 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Categories
          </Link>
          <div className="flex items-center gap-1 min-w-max" role="tablist" aria-label="Service Categories">
            {SERVICE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectCategory(cat.key)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                    active
                      ? "ink-tile-crimson text-white"
                      : "text-slate-600 hover:bg-[#FEF2F2] hover:text-[#E40000]"
                  }`}
                >
                  <CategoryIcon category={cat.key} className="h-3.5 w-3.5 relative z-10" />
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="pl-3 border-l border-slate-200 shrink-0 flex items-center">
          <BharatConnectLogo variant="primary" className="h-8 sm:h-10 w-auto" />
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-center gap-2"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Balanced Full-Width 12-Column Workspace (5-col Checkout Form + 7-col Dynamic Context Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN (5 cols): Compact Recharge & Checkout Form */}
        <section className="lg:col-span-5 surface-card rounded-[20px] p-4 space-y-3.5">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-9 w-9 rounded-full ink-tile-crimson text-white flex items-center justify-center shrink-0">
                <CategoryIcon category={activeCategory} className="h-4 w-4 relative z-10" />
              </span>
              <div className="min-w-0">
                <h1 className="text-base font-bold text-slate-900 tracking-tight truncate">{activeCategory}</h1>
                <p className="text-xs text-slate-500 truncate">
                  {selectedBiller?.billerName || "Enter number to auto-detect operator"}
                </p>
              </div>
            </div>
          </div>

          {/* Main Checkout Form */}
          <form onSubmit={handleProceedToConfirm} className="space-y-3">
            {/* MOBILE PREPAID: Phone Number FIRST → Auto-fetches Operator & Circle! */}
            {isMobilePrepaid ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="prepaid-mobile-first" className="text-xs font-medium text-slate-700">
                      Mobile Number <span className="text-rose-600">*</span>
                    </label>
                    {detectingOperator ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E40000]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Fetching operator...
                      </span>
                    ) : detectedOpInfo?.operator ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Auto-fetched
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Operator auto-fetches on 10 digits</span>
                    )}
                  </div>
                  <input
                    id="prepaid-mobile-first"
                    type="text"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    value={paramValues["Mobile Number"] || ""}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                      pendingMobileRef.current = val;
                      setParamValues((prev) => ({ ...prev, "Mobile Number": val }));
                    }}
                    placeholder="Enter 10-digit mobile number (e.g. 8788626281)"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono font-semibold text-slate-900 placeholder:text-slate-400 hover:border-slate-400 transition-colors"
                    required
                  />
                </div>

                {/* Auto-Fetched Operator Summary (shown only while fetching or once detected) */}
                {detectingOperator && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 flex items-center gap-2 text-xs text-slate-600">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E40000]" />
                    Detecting operator &amp; telecom circle...
                  </div>
                )}

                {!detectingOperator && selectedBiller && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <OperatorLogo
                        billerId={selectedBiller.billerId}
                        name={selectedBiller.billerAliasName}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {detectedOpInfo?.operatorFullName || selectedBiller.billerName}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {detectedOpInfo?.circleFullName ||
                            paramValues["Circle"] ||
                            paramValues["Location"] ||
                            "India"}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-white border border-emerald-200 px-2 py-0.5 text-xs font-semibold text-emerald-700 shrink-0">
                      Auto-Detected
                    </span>
                  </div>
                )}

                {/* Circle dropdown if operator is detected */}
                {selectedBiller &&
                  (selectedBiller.billerInputParams || [])
                    .filter((p) => !p.paramName.toLowerCase().includes("mobile"))
                    .map((p) => {
                      const fid = `cparam-${p.paramName.replace(/\W+/g, "-")}`;
                      const options = p.values ? p.values.split(",").map((v) => v.trim()) : null;
                      return (
                        <div key={p.paramName}>
                          <label htmlFor={fid} className={LABEL_CLS}>
                            {p.paramName}
                          </label>
                          {options ? (
                            <select
                              id={fid}
                              value={paramValues[p.paramName] || options[0]}
                              onChange={(e) =>
                                setParamValues((prev) => ({ ...prev, [p.paramName]: e.target.value }))
                              }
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
                              id={fid}
                              value={paramValues[p.paramName] || ""}
                              onChange={(e) =>
                                setParamValues((prev) => ({ ...prev, [p.paramName]: e.target.value }))
                              }
                              className={INPUT_CLS}
                            />
                          )}
                        </div>
                      );
                    })}
              </div>
            ) : (
              /* OTHER CATEGORIES: Operator Picker + Dynamic MDM Inputs */
              <div className="space-y-3">
                {categoryBillers.length > 0 && (
                  <div>
                    <span className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Operator / Biller
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {categoryBillers.map((b) => {
                        const isSel = selectedBiller?.billerId === b.billerId;
                        return (
                          <button
                            key={b.billerId}
                            type="button"
                            onClick={() => setSelectedBillerId(b.billerId)}
                            className={`rounded-xl border px-2.5 py-2 text-left transition-all flex items-center gap-2 ${
                              isSel
                                ? "border-[#E40000] bg-[#FEF2F2] ring-1 ring-[#E40000]"
                                : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                          >
                            <OperatorLogo billerId={b.billerId} name={b.billerAliasName} size="sm" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {b.billerAliasName || b.billerName}
                              </p>
                              <p className="text-xs text-slate-500 truncate">{b.billerCoverage}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedBiller?.billerInputParams?.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedBiller.billerInputParams.map((p) => {
                      const fid = `cparam-${p.paramName.replace(/\W+/g, "-")}`;
                      const options = p.values ? p.values.split(",").map((v) => v.trim()) : null;
                      const fullSpan = selectedBiller.billerInputParams.length === 1;
                      return (
                        <div key={p.paramName} className={fullSpan ? "sm:col-span-2" : ""}>
                          <label htmlFor={fid} className={LABEL_CLS}>
                            {p.paramName} {!p.isOptional && <span className="text-rose-600">*</span>}
                          </label>
                          {options ? (
                            <select
                              id={fid}
                              value={paramValues[p.paramName] || ""}
                              onChange={(e) =>
                                setParamValues((prev) => ({ ...prev, [p.paramName]: e.target.value }))
                              }
                              className={INPUT_CLS}
                              required={!p.isOptional}
                            >
                              {options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id={fid}
                              type="text"
                              inputMode={p.dataType === "NUMERIC" ? "numeric" : "text"}
                              value={paramValues[p.paramName] || ""}
                              onChange={(e) =>
                                setParamValues((prev) => ({ ...prev, [p.paramName]: e.target.value }))
                              }
                              minLength={p.minLength > 0 ? p.minLength : undefined}
                              maxLength={p.maxLength > 0 ? p.maxLength : undefined}
                              autoCorrect="off"
                              spellCheck={false}
                              className={`${INPUT_CLS} font-mono`}
                              required={!p.isOptional}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Inline Fetch / Verify Action */}
            {selectedBiller?.billerFetchRequiremet !== "NOT_SUPPORTED" && (
              <button
                type="button"
                onClick={handleFetchBill}
                disabled={loadingFetch}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-900 bg-white px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-50 transition-colors"
              >
                <FileSearch className="h-3.5 w-3.5" />
                {loadingFetch ? "Fetching Live Bill..." : "Fetch My Bill"}
              </button>
            )}

            {selectedBiller?.billerFetchRequiremet === "NOT_SUPPORTED" &&
              selectedBiller?.billerSupportBillValidation !== "NOT_SUPPORTED" && (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleVerifyAccount}
                    disabled={loadingValidate}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    {loadingValidate ? "Verifying..." : "Verify Account"}
                  </button>
                  {validationState?.ok && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified ({validationState.approvalRefNo})
                    </span>
                  )}
                </div>
              )}

            {/* Amount Row */}
            <div>
              <label htmlFor="portal-amount" className={LABEL_CLS}>
                Amount (₹) <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-bold text-slate-500">₹</span>
                <input
                  id="portal-amount"
                  type="text"
                  inputMode="decimal"
                  value={amountRupees}
                  onChange={(e) => {
                    setAmountRupees(e.target.value);
                    setSelectedPlanId(null);
                  }}
                  placeholder={isFetchMandatory ? "Click 'Fetch My Bill' above" : "Enter amount"}
                  readOnly={isFetchMandatory && selectedBiller?.billerPaymentExactness === "Exact"}
                  className={`${INPUT_CLS} pl-6 font-mono font-bold text-sm`}
                  required
                />
              </div>
            </div>

            {/* Compact Payment Method Selector */}
            <fieldset className="pt-2 border-t border-slate-100 space-y-2">
              <legend className="text-xs font-semibold text-slate-700">Payment Method</legend>
              <div className="flex flex-wrap gap-1.5">
                {CONSUMER_PAYMENT_MODES.map((m) => {
                  const disabled = isCreditCardBiller && ["Credit Card", "Wallet"].includes(m.id);
                  const active = paymentMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setPaymentMode(m.id);
                        setPaymentAccountInfo(m.placeholder);
                      }}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        disabled
                          ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
                          : active
                          ? "border-[#E40000] bg-[#FEF2F2] text-[#E40000]"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label htmlFor="payer-acct" className={LABEL_CLS}>
                    {paymentMode === "UPI" || paymentMode === "Bharat QR"
                      ? "UPI ID (VPA) *"
                      : `${paymentMode} Details *`}
                  </label>
                  <input
                    id="payer-acct"
                    value={paymentAccountInfo}
                    onChange={(e) => setPaymentAccountInfo(e.target.value)}
                    placeholder={CONSUMER_PAYMENT_MODES.find((m) => m.id === paymentMode)?.placeholder}
                    className={`${INPUT_CLS} font-mono`}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="payer-mobile" className={LABEL_CLS}>Receipt Mobile *</label>
                  <input
                    id="payer-mobile"
                    type="text"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value.replace(/\D/g, ""))}
                    className={`${INPUT_CLS} font-mono`}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="payer-name" className={LABEL_CLS}>Full Name *</label>
                  <input
                    id="payer-name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={INPUT_CLS}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="payer-email" className={LABEL_CLS}>Email (optional)</label>
                  <input
                    id="payer-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
            </fieldset>

            {/* Proceed to Bill Confirmation CTA */}
            <button
              type="submit"
              disabled={!selectedBiller || (isFetchMandatory && !fetchedBill) || !Number(amountRupees)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-black hover:bg-[#E40000] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              {`Proceed to Confirm ₹${Number(totalPayableRupees || 0).toFixed(2)}`}
            </button>
          </form>
        </section>

        {/* RIGHT COLUMN (7 cols): Dynamic Plans OR Live Bill / Quick Top-Up + Recent History */}
        <div className="lg:col-span-7 space-y-4">
          {isMobilePrepaid && !selectedBiller ? (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#E40000]" aria-hidden="true" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Enter Mobile Number to View Plans
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Type a 10-digit Indian mobile number on the left — your telecom operator, circle, and matching recharge plans will load automatically.
              </p>
            </section>
          ) : billerPlans.length > 0 ? (
            <section className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 shadow-2xs space-y-3">
              {/* Top Breadcrumb + Title + Search/Refresh */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500">
                    <span className="text-[#0066FF] font-medium">Recharge</span>
                    <span className="mx-1 text-slate-400">›</span>
                    <span className="text-[#0066FF] font-medium">{selectedBiller?.billerAliasName || activeCategory}</span>
                    <span className="mx-1 text-slate-400">›</span>
                    <span className="text-slate-700 font-medium">All packs</span>
                  </p>
                  <h2 className="mt-1 text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    Recharge Packs
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <search className="relative w-40 sm:w-48">
                    <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2" aria-hidden="true" />
                    <input
                      type="search"
                      value={planSearch}
                      onChange={(e) => setPlanSearch(e.target.value)}
                      placeholder="Search ₹ or pack..."
                      aria-label="Search recharge packs"
                      className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400"
                    />
                  </search>
                  <button
                    type="button"
                    onClick={handleRefreshPlans}
                    disabled={loadingPlans}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <RefreshCw className={`h-3 w-3 ${loadingPlans ? "animate-spin" : ""}`} />
                    Refresh
                  </button>
                </div>
              </div>

              {/* Airtel-style Clean Underline Category Tabs */}
              <div
                className="flex items-center gap-5 overflow-x-auto border-b border-slate-200"
                role="tablist"
                aria-label="Plan categories"
              >
                {planCategories.map((cat) => {
                  const active = planTab === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPlanTab(cat)}
                      className={`pb-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                        active
                          ? "border-slate-900 text-slate-900"
                          : "border-transparent text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {cat === "ALL" ? "All Packs" : cat}
                    </button>
                  );
                })}
              </div>

              {/* Airtel-style Stacked Horizontal Recharge Pack Cards */}
              <div className="space-y-3 max-h-[460px] overflow-y-auto pr-0.5 pt-1">
                {visiblePlans.map((pl, idx) => {
                  const chosen = selectedPlanId === pl.planId;
                  const expanded = expandedPlanId === pl.planId;
                  const infoMap = Object.fromEntries(
                    (pl.planAddnlInfo || []).map((t) => [String(t.paramName || "").toLowerCase().trim(), t.paramValue])
                  );
                  const dataVal =
                    infoMap.data ||
                    infoMap.channels ||
                    infoMap["package name"] ||
                    pl.categoryType;
                  const validityVal =
                    infoMap.validity ||
                    infoMap["plan duration"] ||
                    infoMap["package duration"] ||
                    pl.categorySubType;
                  const has5G = (pl.planDesc || "").toLowerCase().includes("5g");
                  const isUnlimited =
                    (pl.planDesc || "").toLowerCase().includes("unlimited") ||
                    (pl.categoryType || "").toLowerCase().includes("unlimited");
                  const showRibbon = idx === 0 || has5G;
                  const ribbonText = has5G
                    ? `Unlimited 5G + ${dataVal}`
                    : `${pl.categoryType} • ${validityVal}`;
                  const perkText = has5G
                    ? "Unlimited 5G Data"
                    : pl.planDesc?.split(",")[0] || pl.categoryType;

                  return (
                    <div key={pl.planId} className="pt-0.5">
                      {showRibbon && (
                        <div className="inline-block rounded-t-md bg-[#B91C1C] text-white px-2.5 py-0.5 text-xs font-semibold ml-0">
                          {ribbonText}
                        </div>
                      )}

                      <div
                        className={`bg-white border transition-all ${
                          showRibbon ? "rounded-b-xl rounded-tr-xl" : "rounded-xl"
                        } ${
                          chosen
                            ? "border-[#E40000] ring-1 ring-[#E40000] shadow-xs"
                            : "border-slate-200 hover:border-slate-300 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
                        }`}
                      >
                        {/* Clickable Top 3-Column Metrics Row + Blue Chevron */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPlanId(pl.planId);
                            setAmountRupees(String(pl.amountInRupees));
                          }}
                          className="w-full text-left px-4 py-3 grid grid-cols-12 items-center gap-2 hover:bg-slate-50/50 transition-colors rounded-t-xl"
                        >
                          {/* Col 1: Price + Call type */}
                          <div className="col-span-4 flex flex-wrap items-baseline gap-1">
                            <span className="text-sm font-bold text-slate-900 tabular-nums">
                              ₹ {pl.amountInRupees}
                            </span>
                            <span className="text-xs text-slate-500 truncate">
                              {isUnlimited ? "unlimited call" : pl.categoryType.toLowerCase()}
                            </span>
                          </div>

                          {/* Col 2: Data / Pack highlight */}
                          <div className="col-span-4 flex flex-wrap items-baseline gap-1">
                            <span className="text-sm font-bold text-slate-900 truncate">
                              {dataVal}
                            </span>
                            {infoMap.data && (
                              <span className="text-xs text-slate-500">data</span>
                            )}
                          </div>

                          {/* Col 3: Validity */}
                          <div className="col-span-3 flex flex-wrap items-baseline gap-1">
                            <span className="text-sm font-bold text-slate-900 truncate">
                              {validityVal}
                            </span>
                            <span className="text-xs text-slate-500">validity</span>
                          </div>

                          {/* Far Right: Blue Chevron */}
                          <div className="col-span-1 flex justify-end">
                            <ChevronRight
                              className={`h-4 w-4 ${chosen ? "text-[#E40000]" : "text-[#0066FF]"}`}
                              aria-hidden="true"
                            />
                          </div>
                        </button>

                        {/* Hairline Divider + Bottom Perk & VIEW DETAILS Row */}
                        <div className="border-t border-slate-100 px-4 py-2.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              aria-hidden="true"
                              className={`h-5 w-5 rounded-full text-white text-[9px] font-bold flex items-center justify-center shrink-0 ${
                                has5G ? "bg-[#E40000]" : "bg-slate-900"
                              }`}
                            >
                              {has5G ? "5G" : "★"}
                            </span>
                            <span className="text-xs text-slate-600 truncate">{perkText}</span>
                            {chosen && (
                              <span className="rounded-full bg-[#FEF2F2] border border-[#FECACA] px-2 py-0.5 text-xs font-semibold text-[#E40000] shrink-0">
                                Selected
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPlanId(expanded ? null : pl.planId)
                            }
                            aria-expanded={expanded}
                            className="text-xs font-bold uppercase tracking-wide text-[#0066FF] hover:underline shrink-0"
                          >
                            {expanded ? "HIDE DETAILS" : "VIEW DETAILS"}
                          </button>
                        </div>

                        {/* Expandable Pack Details Drawer */}
                        {expanded && (
                          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 rounded-b-xl space-y-2 text-xs">
                            <p className="text-slate-700 leading-relaxed">{pl.planDesc}</p>
                            <div className="flex flex-wrap gap-3 text-slate-500">
                              <span>
                                Plan ID: <strong className="font-mono text-slate-700">{pl.planId}</strong>
                              </span>
                              {(pl.planAddnlInfo || []).map((tag) => (
                                <span key={tag.paramName}>
                                  {tag.paramName}: <strong className="text-slate-700">{tag.paramValue}</strong>
                                </span>
                              ))}
                            </div>
                            <div className="pt-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPlanId(pl.planId);
                                  setAmountRupees(String(pl.amountInRupees));
                                  setExpandedPlanId(null);
                                }}
                                className="rounded-md bg-black hover:bg-[#E40000] text-white px-3 py-1 text-xs font-bold uppercase tracking-wider transition-colors"
                              >
                                Select ₹{pl.amountInRupees} Pack
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            /* Bill Summary / Quick Top-Up / Fee Breakdown Card for Utility & Top-Up Billers */
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs space-y-3.5">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ReceiptText className="h-4 w-4 text-[#E40000]" aria-hidden="true" />
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    {fetchedBill?.billerResponse
                      ? "Live Bill Details"
                      : isFetchMandatory
                      ? "Live Bill Preview & Biller Info"
                      : `Quick Top-Up — ${selectedBiller?.billerAliasName || activeCategory}`}
                  </h2>
                </div>
                {fetchedBill?.billerResponse && (
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    Fetched Live
                  </span>
                )}
              </div>

              {/* Screen (c): Fetched Bill Display — ALL 12 required NPCI fields (a–l) */}
              {fetchedBill?.billerResponse ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Biller Name</dt>
                      <dd className="font-bold text-slate-900 text-right">{selectedBiller?.billerName}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Customer Name</dt>
                      <dd className="font-bold text-slate-900 text-right">{fetchedBill.billerResponse.customerName || "—"}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Customer Number</dt>
                      <dd className="font-mono font-semibold text-slate-900 text-right">{primaryCustomerNumber}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Bill Date</dt>
                      <dd className="font-mono text-slate-800 text-right">{fetchedBill.billerResponse.billDate || "—"}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Bill Period</dt>
                      <dd className="font-semibold text-slate-800 text-right">{fetchedBill.billerResponse.billPeriod || "—"}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Bill Number</dt>
                      <dd className="font-mono font-semibold text-slate-900 text-right">{fetchedBill.billerResponse.billNumber || "—"}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Due Date</dt>
                      <dd className="font-mono font-bold text-rose-700 text-right">{fetchedBill.billerResponse.dueDate || "—"}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Bill Amount</dt>
                      <dd className="font-mono font-bold text-slate-900 text-right">
                        {formatRupeesFromPaise(fetchedBill.billerResponse.billAmount)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Customer Convenience Fees</dt>
                      <dd className="font-mono font-semibold text-slate-900 text-right">
                        ₹{ccfRupees.toFixed(2)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                      <dt className="font-bold text-slate-900">Total Amount</dt>
                      <dd className="font-mono font-black text-emerald-700 text-right">
                        ₹{Number(totalPayableRupees || 0).toFixed(2)}
                      </dd>
                    </div>
                  </dl>

                  {/* (k) Payment Mode selector */}
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-bold text-slate-700">Payment Mode</p>
                    <div className="flex flex-wrap gap-1.5">
                      {CONSUMER_PAYMENT_MODES.map((m) => {
                        const disabled = isCreditCardBiller && ["Credit Card", "Wallet"].includes(m.id);
                        const active = paymentMode === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                              setPaymentMode(m.id);
                              setPaymentAccountInfo(m.placeholder);
                            }}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                              disabled
                                ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
                                : active
                                  ? "border-[#E40000] bg-[#FEF2F2] text-[#E40000]"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {m.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* (l) Multiple Amount Option */}
                  <div className="space-y-1.5 pt-1 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-700">Multiple Amount Option</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {amountOptionsList.map((opt) => {
                        const active = selectedAmountOption === opt.key;
                        return (
                          <label
                            key={opt.key}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                              active
                                ? "border-[#E40000] bg-[#FEF2F2]/60 text-slate-900"
                                : "border-slate-200 bg-slate-50/50 text-slate-700 hover:border-slate-300"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="multiple-amount-option"
                                checked={active}
                                onChange={() => {
                                  setSelectedAmountOption(opt.key);
                                  setAmountRupees((opt.paise / 100).toFixed(2));
                                }}
                                className="accent-[#E40000]"
                              />
                              <span className="font-semibold">{opt.label}</span>
                            </span>
                            <span className="font-mono font-bold">
                              {formatRupeesFromPaise(opt.paise)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {amountOptionsList.length <= 1 && (
                      <p className="text-[11px] text-slate-500">
                        {selectedBiller?.billerPaymentExactness === "Exact"
                          ? "Only exact bill amount payment is permitted by this biller."
                          : "You can also enter a custom amount in the Amount field on the left."}
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleProceedToConfirm}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#111318] hover:bg-[#E40000] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition-colors"
                    >
                      Proceed to Bill Confirmation
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : !isFetchMandatory ? (
                /* Interactive Quick Top-Up Grid for FASTag / NCMC / Prepaid Meter */
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">Select a quick top-up amount:</p>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {QUICK_AMOUNTS.map((amt) => {
                      const active = Number(amountRupees) === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setAmountRupees(String(amt))}
                          className={`rounded-xl border py-2.5 text-center transition-all ${
                            active
                              ? "border-[#E40000] bg-[#FEF2F2] text-[#E40000] ring-1 ring-[#E40000]"
                              : "border-slate-200 bg-slate-50/50 text-slate-800 hover:border-[#E40000]/50"
                          }`}
                        >
                          <p className="text-sm font-bold tabular-nums">₹{amt}</p>
                          <p className="text-xs text-slate-500">Top-Up</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Ready to fetch your {selectedBiller?.billerAliasName} bill
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Enter your details on the left and click &ldquo;Fetch My Bill&rdquo; to load the exact due amount and due date.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFetchBill}
                    disabled={loadingFetch}
                    className="shrink-0 rounded-lg bg-black hover:bg-[#E40000] text-white px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    {loadingFetch ? "Fetching..." : "Fetch Now"}
                  </button>
                </div>
              )}

              {/* Transparent Convenience Fee Breakdown (CCF1 + 18% GST) */}
              {ccf1Data && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs space-y-1.5">
                  <p className="font-bold text-amber-900">Transparent Fee Breakdown (NBBL CCF1)</p>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded bg-white px-2.5 py-1.5 border border-amber-100">
                      <span className="block text-slate-500">Base Amount</span>
                      <span className="font-mono font-bold text-slate-900">₹{ccf1Data.amountInRupees.toFixed(2)}</span>
                    </div>
                    <div className="rounded bg-white px-2.5 py-1.5 border border-amber-100">
                      <span className="block text-slate-500">CCF1 + 18% GST</span>
                      <span className="font-mono font-bold text-amber-800">₹{ccf1Data.finalCCF1Rupees.toFixed(2)}</span>
                    </div>
                    <div className="rounded bg-white px-2.5 py-1.5 border border-amber-200">
                      <span className="block text-slate-500">Total Payable</span>
                      <span className="font-mono font-bold text-[#E40000]">₹{ccf1Data.totalPayableRupees.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Compact Biller Metadata Strip */}
              {selectedBiller && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                  <div className="rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-2">
                    <span className="block text-slate-400">Coverage</span>
                    <span className="font-semibold text-slate-800">{selectedBiller.billerCoverage}</span>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-2">
                    <span className="block text-slate-400">Exactness</span>
                    <span className="font-semibold text-slate-800">{selectedBiller.billerPaymentExactness}</span>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-2">
                    <span className="block text-slate-400">Bill Fetch</span>
                    <span className="font-semibold text-slate-800">{selectedBiller.billerFetchRequiremet}</span>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-2">
                    <span className="block text-slate-400">Validation</span>
                    <span className="font-semibold text-slate-800">{selectedBiller.billerSupportBillValidation}</span>
                  </div>
                </div>
              )}

              {isCreditCardBiller && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Per NPCI BBPS rules, Credit Card bills accept UPI and Debit Card only (Credit Card &amp; Wallet modes are disabled).
                </p>
              )}
            </section>
          )}

          {/* Compact Recent Recharges / Quick Repeat Panel (fills bottom right cleanly!) */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Recent Payments &amp; Quick Repeat
              </h2>
              <Link to="/payments" className="text-xs font-bold uppercase tracking-wider text-[#E40000] hover:underline">
                View All →
              </Link>
            </div>

            {categoryRecentTxns.length === 0 ? (
              <p className="text-xs text-slate-500 py-1">
                Completed payments will appear here for one-click repeat recharges.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {categoryRecentTxns.slice(0, 4).map((t) => (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => {
                      if (t.billerCategory && t.billerCategory !== activeCategory) {
                        setActiveCategory(t.billerCategory);
                      }
                      setSelectedBillerId(t.billerId);
                      const firstVal = t.inputParams?.[0]?.paramValue;
                      if (firstVal && t.billerCategory === "Mobile Prepaid") {
                        pendingMobileRef.current = firstVal;
                      }
                      if (t.amountInfo?.amount) {
                        setAmountRupees((Number(t.amountInfo.amount) / 100).toFixed(0));
                      }
                    }}
                    className="group rounded-xl border border-slate-200 hover:border-[#E40000] hover:bg-[#FEF2F2]/40 p-2.5 flex items-center justify-between gap-2 text-left transition-all"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <OperatorLogo billerId={t.billerId} name={t.billerName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {t.billerName || t.billerId}
                        </p>
                        <p className="text-xs text-slate-500 font-mono truncate">
                          {t.inputParams?.[0]?.paramValue || t.customerInfo?.customerMobile}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-slate-900 tabular-nums">
                        {formatRupeesFromPaise(t.amountInfo?.amount)}
                      </p>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#E40000]">
                        <RotateCcw className="h-3 w-3" />
                        Refill
                      </span>
                    </div>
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
