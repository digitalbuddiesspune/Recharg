import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { portalApi, SERVICE_CATEGORIES, formatRupeesFromPaise } from "../lib/api";
import CategoryIcon from "../components/CategoryIcon";
import OperatorLogo from "../components/OperatorLogo";

const HERO_SLIDES = [
  {
    title: "Instant Mobile & DTH Recharge",
    subtitle: "Auto-detect your operator & enjoy the latest 5G unlimited plans",
    cta: "RECHARGE NOW",
    to: "/recharge?category=Mobile%20Prepaid",
    badgeTop: "INSTANT",
    badgeBottom: "BBPS",
    image: "/images/Connected%20Future_%20Smart%20Services%20Banner.webp",
    alt: "Connected Future Smart Services Banner for Mobile and DTH Recharges",
  },
  {
    title: "Pay All Utility Bills in 1 Click",
    subtitle: "Fetch live Electricity, LPG Gas, FASTag & Credit Card bills instantly",
    cta: "PAY BILLS",
    to: "/recharge?category=Electricity",
    badgeTop: "LIVE BILL",
    badgeBottom: "FETCH",
    image: "/images/Smartphone,%20Receipt%20and%20Rupee%20Coin.webp",
    alt: "Smartphone, Receipt and Rupee Coin illustration",
  },
  {
    title: "100% B-Assured & 24×7 Support",
    subtitle: "Track payment status, instant refunds & raise NPCI complaints anytime",
    cta: "TRACK NOW",
    to: "/payments",
    badgeTop: "B-ASSURED",
    badgeBottom: "SUPPORT",
    image: "/images/secure.webp",
    alt: "Secure BBPS payment protection and 24x7 support illustration",
  },
];

const QUICK_TABS = [
  { key: "Mobile Prepaid", label: "Prepaid" },
  { key: "DTH", label: "DTH" },
  { key: "Electricity", label: "Electricity" },
  { key: "Fastag", label: "FASTag" },
  { key: "LPG Gas", label: "LPG Gas" },
  { key: "Credit Card", label: "Credit Card" },
];

const WHAT_WE_PROVIDE = [
  {
    eyebrow: "RECHARGES & OTT",
    title: "Mobile, DTH & Entertainment Plans",
    description:
      "Auto-detect your telecom operator & circle in one second, compare live 5G prepaid & DTH packs, and recharge without switching apps.",
    highlights: [
      "Airtel, Jio, Vi & BSNL Prepaid Plans",
      "Dish TV & Tata Play HD Packs",
      "ZEE5 Annual & Club Subscriptions",
    ],
    image: "/images/Connected%20Future_%20Smart%20Services%20Banner.webp",
    alt: "Connected Future Smart Services Banner for Mobile, DTH & Entertainment Plans",
    cta: "Explore Recharges",
    to: "/recharge?category=Mobile%20Prepaid",
  },
  {
    eyebrow: "UTILITY BILLS & PASSBOOK",
    title: "Live Bill Fetch, FASTag & Receipts",
    description:
      "Fetch your exact due amount directly from Bharat Connect billers, pay via UPI or Cards, and access every B-Assured receipt in your passbook.",
    highlights: [
      "MSEDCL Electricity & HP LPG Gas Bills",
      "HDFC Credit Card & NPS Contributions",
      "ICICI FASTag, Metro NCMC & Prepaid Meters",
    ],
    image: "/images/Smartphone,%20Receipt%20and%20Rupee%20Coin.webp",
    alt: "Smartphone, Receipt and Rupee Coin illustration",
    cta: "Pay Utility Bills",
    to: "/recharge?category=Electricity",
  },
  {
    eyebrow: "TRACKING & 24×7 CARE",
    title: "Real-Time Status & Instant Refunds",
    description:
      "Never lose track of a payment. Check live BBPS transaction status, view automatic refund credits, and raise NPCI-tracked complaints anytime.",
    highlights: [
      "Track by Transaction ID or Mobile Number",
      "Automated Refund Updates in Passbook",
      "Structured NPCI Complaint Resolution",
    ],
    image: "/images/secure.webp",
    alt: "Secure BBPS tracking, refunds and customer support illustration",
    cta: "Visit Help Center",
    to: "/support",
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  const [slideIdx, setSlideIdx] = useState(0);
  const [billers, setBillers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [recentTxns, setRecentTxns] = useState([]);

  const [activeTab, setActiveTab] = useState("Mobile Prepaid");
  const [providerFilter, setProviderFilter] = useState("ALL");
  const [billerId, setBillerId] = useState("");
  const [primaryInput, setPrimaryInput] = useState("");
  const [quickAmount, setQuickAmount] = useState("299");

  const [detectingOp, setDetectingOp] = useState(false);
  const [detectedInfo, setDetectedInfo] = useState(null);
  const lastLookedUpRef = useRef("");

  useEffect(() => {
    portalApi.listBillers().then((res) => {
      if (res.ok) setBillers(res.data.billers || []);
    });
    portalApi.listPlans({ status: "ACTIVE" }).then((res) => {
      if (res.ok) setPlans(res.data.plans || []);
    });
    portalApi.listTransactions(4).then((res) => {
      if (res.ok) setRecentTxns(res.data.transactions || []);
    });
  }, []);

  const tabBillers = useMemo(
    () => billers.filter((b) => b.billerCategory === activeTab),
    [billers, activeTab]
  );

  const selectedBiller = useMemo(
    () => tabBillers.find((b) => b.billerId === billerId) || tabBillers[0] || null,
    [tabBillers, billerId]
  );

  const tabPlans = useMemo(
    () => plans.filter((p) => p.billerId === selectedBiller?.billerId).slice(0, 4),
    [plans, selectedBiller?.billerId]
  );

  useEffect(() => {
    setPrimaryInput("");
    setDetectedInfo(null);
    lastLookedUpRef.current = "";
  }, [activeTab]);

  useEffect(() => {
    if (!selectedBiller) return;
    setBillerId(selectedBiller.billerId);
    const firstPlan = plans.find((p) => p.billerId === selectedBiller.billerId);
    if (firstPlan) setQuickAmount(String(firstPlan.amountInRupees));
    else if (selectedBiller.billerFetchRequiremet === "MANDATORY") setQuickAmount("");
    else setQuickAmount("500");
  }, [selectedBiller?.billerId, plans.length]);

  // Live operator & circle auto-detection via api.dharun.dev
  useEffect(() => {
    if (activeTab !== "Mobile Prepaid") return;
    const digits = primaryInput.replace(/\D/g, "");
    if (digits.length < 10) {
      setDetectedInfo(null);
      lastLookedUpRef.current = "";
      return;
    }
    if (!/^[6-9]\d{9}$/.test(digits) || lastLookedUpRef.current === digits) return;

    let cancelled = false;
    lastLookedUpRef.current = digits;
    setDetectingOp(true);

    portalApi.lookupOperator(digits).then((res) => {
      if (cancelled) return;
      setDetectingOp(false);
      if (res.ok && res.data.found) {
        setBillerId(res.data.billerId);
        setDetectedInfo({
          operator: res.data.operator,
          circle: res.data.circle,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeTab, primaryInput]);

  const firstParam = selectedBiller?.billerInputParams?.[0];
  const isMobileTab = activeTab === "Mobile Prepaid";
  const slide = HERO_SLIDES[slideIdx];

  function prevSlide() {
    setSlideIdx((i) => (i === 0 ? HERO_SLIDES.length - 1 : i - 1));
  }

  function nextSlide() {
    setSlideIdx((i) => (i === HERO_SLIDES.length - 1 ? 0 : i + 1));
  }

  function handleQuickSubmit(e) {
    e.preventDefault();
    const qs = new URLSearchParams({
      category: activeTab,
      ...(selectedBiller ? { billerId: selectedBiller.billerId } : {}),
    });
    const cleanNum = primaryInput.replace(/\D/g, "");
    if (isMobileTab && /^[6-9]\d{9}$/.test(cleanNum)) {
      qs.set("mobile", cleanNum);
    }
    if (detectedInfo?.circle) {
      qs.set("circle", detectedInfo.circle);
    }
    navigate(`/recharge?${qs.toString()}`);
  }

  return (
    <div className="w-full">
      {/* 1. FULL-BLEED WHITE SPLIT HERO CAROUSEL (Desktop + Airtel Mobile Wave Layout) */}
      <section className="relative w-full bg-white border-b border-slate-200/70 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[410px]">
          {/* Left / Top Hero Copy + Black CTA */}
          <div className="lg:col-span-6 px-5 sm:px-6 lg:pl-24 lg:pr-10 pt-7 pb-5 lg:py-14 flex flex-col justify-between gap-6 lg:gap-8 z-10">
            <div className="space-y-3 sm:space-y-4 max-w-lg">
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                {slide.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {slide.subtitle}
              </p>
              <div className="pt-1 sm:pt-2">
                <Link
                  to={slide.to}
                  className="inline-flex items-center justify-center rounded-lg bg-black hover:bg-slate-800 text-white px-6 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  {slide.cta}
                </Link>
              </div>
            </div>

            {/* Desktop Circular Black Carousel Controls */}
            <div className="hidden lg:flex items-center gap-4 pt-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="h-8 w-8 rounded-full bg-black hover:bg-slate-800 text-white flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold text-slate-700 tabular-nums">
                {slideIdx + 1}/{HERO_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="h-8 w-8 rounded-full bg-black hover:bg-slate-800 text-white flex items-center justify-center transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right / Bottom Curved Crimson Panel + Generated 3D Showcase Image */}
          <div className="lg:col-span-6 relative bg-gradient-to-br from-[#C40000] via-[#E40000] to-[#7D0000] flex flex-col items-center justify-center pt-16 pb-7 px-5 sm:px-10 lg:py-10 lg:pr-24 overflow-hidden">
            {/* Mobile Horizontal Top White S-Curve Wave (matches Airtel mobile screenshot) */}
            <svg
              viewBox="0 0 420 90"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="lg:hidden absolute top-0 left-0 w-full h-16 text-white fill-current pointer-events-none z-10"
            >
              <path d="M0,0 L420,0 L420,25 C315,-10 185,95 0,68 Z" />
            </svg>

            {/* Desktop Vertical Left White S-Curve Wave */}
            <svg
              viewBox="0 0 120 420"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden lg:block absolute left-0 top-0 h-full w-24 text-white fill-current pointer-events-none z-10"
            >
              <path d="M0,0 L85,0 C115,90 25,210 55,330 C68,375 35,405 18,420 L0,420 Z" />
            </svg>

            <div className="relative z-10 flex items-center justify-center w-full max-w-md lg:ml-12">
              <img
                src={slide.image}
                alt={slide.alt}
                width="480"
                height="320"
                loading="eager"
                className="w-full h-48 sm:h-64 object-cover rounded-2xl shadow-2xl border-2 border-white/25"
              />
              {/* Floating Red Badge Stamp */}
              <div className="flex flex-col items-center justify-center absolute -bottom-2.5 -right-2 sm:-bottom-3 sm:-right-3 rounded-xl bg-[#E40000] border-2 border-white px-3 py-1.5 sm:px-4 sm:py-2 text-white shadow-xl -rotate-3">
                <span className="text-[10px] sm:text-xs font-bold tracking-widest uppercase leading-none">
                  {slide.badgeTop}
                </span>
                <span className="text-xs sm:text-base font-extrabold tracking-wide uppercase leading-tight">
                  {slide.badgeBottom}
                </span>
              </div>
            </div>

            {/* Mobile Carousel Controls overlaid cleanly at bottom-left of crimson panel */}
            <div className="lg:hidden relative z-10 w-full max-w-md flex items-center gap-3 mt-4">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="h-8 w-8 rounded-full bg-black text-white flex items-center justify-center shadow-md"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold text-white/95 tabular-nums">
                {slideIdx + 1}/{HERO_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="h-8 w-8 rounded-full bg-black text-white flex items-center justify-center shadow-md"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CIRCULAR SERVICE ICON GRID (4-col on mobile, centered flex strip on desktop) */}
      <section className="w-full px-4 sm:px-6 lg:px-24 py-8 sm:py-10 space-y-8">
        <div className="space-y-5 sm:space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-left sm:text-center">
            Recharge or pay a bill
          </h2>

          <div className="grid grid-cols-4 sm:flex sm:flex-wrap sm:items-start sm:justify-center gap-x-2 gap-y-5 sm:gap-7">
            {SERVICE_CATEGORIES.map((cat) => (
              <Link
                key={cat.key}
                to={`/recharge?category=${encodeURIComponent(cat.key)}`}
                className="group flex flex-col items-center gap-2 sm:gap-2.5 sm:w-24 text-center"
              >
                <span className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-[#E6EBF7] group-hover:bg-[#E40000] text-slate-900 group-hover:text-white flex items-center justify-center transition-all shadow-2xs group-hover:scale-105">
                  <CategoryIcon category={cat.key} className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-slate-700 group-hover:text-[#E40000] leading-snug transition-colors">
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* 3. CENTERED FLOATING PROMO PILL BAR (matches Airtel's "Faster speeds. Just for you. [UPGRADE NOW]") */}
        <div className="max-w-xl mx-auto rounded-2xl bg-white border border-slate-200/80 shadow-sm px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="h-11 w-11 rounded-xl bg-[#E40000] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Zap className="h-5 w-5 fill-white" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Faster recharges. Built for you.
              </p>
              <p className="text-xs sm:text-sm text-slate-500">
                Auto-detect Jio, Airtel, Vi &amp; BSNL from your phone number
              </p>
            </div>
          </div>
          <Link
            to="/recharge"
            className="shrink-0 rounded-full border border-slate-900 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-900 hover:bg-slate-900 hover:text-white transition-colors"
          >
            RECHARGE NOW
          </Link>
        </div>

        {/* 4. QUICK RECHARGE & AUTO-OPERATOR BAR */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-6 overflow-x-auto border-b border-slate-100" role="tablist">
            {QUICK_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.key);
                    setBillerId("");
                  }}
                  className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${active
                    ? "border-[#E40000] text-[#E40000]"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleQuickSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              {/* Mobile / Consumer Number FIRST */}
              <div className="md:col-span-4">
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="q-input" className="text-xs font-medium text-slate-700">
                    {firstParam?.paramName || "Mobile / Consumer Number"}
                  </label>
                  {isMobileTab && detectingOp && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E40000]">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Detecting...
                    </span>
                  )}
                  {isMobileTab && !detectingOp && detectedInfo && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {detectedInfo.operator} • {detectedInfo.circle}
                    </span>
                  )}
                </div>
                <input
                  id="q-input"
                  type="text"
                  inputMode={isMobileTab || firstParam?.dataType === "NUMERIC" ? "numeric" : "text"}
                  maxLength={isMobileTab ? 10 : undefined}
                  value={primaryInput}
                  onChange={(e) =>
                    setPrimaryInput(isMobileTab ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value)
                  }
                  placeholder={isMobileTab ? "Enter 10-digit mobile number" : `Enter ${firstParam?.paramName || "number"}`}
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 placeholder:text-slate-400 font-mono"
                />
              </div>

              {/* Auto-detected Operator */}
              <div className="md:col-span-3">
                <label htmlFor="q-biller" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Operator {detectedInfo ? "(Auto-detected)" : ""}
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-2.5 py-1 bg-white">
                  {selectedBiller && (
                    <OperatorLogo
                      billerId={selectedBiller.billerId}
                      name={selectedBiller.billerAliasName}
                      size="sm"
                    />
                  )}
                  <div className="relative flex-1 min-w-0">
                    <select
                      id="q-biller"
                      value={selectedBiller?.billerId || ""}
                      onChange={(e) => {
                        setBillerId(e.target.value);
                        setDetectedInfo(null);
                      }}
                      className="w-full appearance-none bg-transparent pr-5 py-1 text-sm font-semibold text-slate-900 cursor-pointer focus:outline-none truncate"
                    >
                      {tabBillers.map((b) => (
                        <option key={b.billerId} value={b.billerId}>
                          {b.billerAliasName || b.billerName}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="h-4 w-4 text-slate-400 absolute right-0 top-1.5 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Amount */}
              <div className="md:col-span-2">
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  {selectedBiller?.billerFetchRequiremet === "MANDATORY" ? "Bill" : "Starts From"}
                </span>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 tabular-nums">
                  {selectedBiller?.billerFetchRequiremet === "MANDATORY" ? "Auto Fetch" : `₹${quickAmount}`}
                </div>
              </div>

              {/* Solid Black Action Button */}
              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-black hover:bg-[#E40000] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors"
                >
                  {selectedBiller?.billerFetchRequiremet === "MANDATORY"
                    ? "Fetch & Pay Bill"
                    : tabPlans.length > 0
                      ? "Browse Plans"
                      : "Proceed to Pay"}
                </button>
              </div>
            </div>

            {tabPlans.length > 0 && (
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-500 uppercase tracking-wide">
                  {selectedBiller?.billerAliasName} Plans:
                </span>
                {tabPlans.map((pl) => (
                  <button
                    key={pl.planId}
                    type="button"
                    onClick={() => {
                      const qs = new URLSearchParams({
                        category: activeTab,
                        billerId: selectedBiller.billerId,
                        ...(isMobileTab && /^[6-9]\d{9}$/.test(primaryInput) ? { mobile: primaryInput } : {}),
                        ...(detectedInfo?.circle ? { circle: detectedInfo.circle } : {}),
                      });
                      navigate(`/recharge?${qs.toString()}`);
                    }}
                    className="rounded-full border border-slate-200 hover:border-[#E40000] hover:bg-[#FEF2F2] px-3 py-1 transition-colors"
                  >
                    <span className="font-bold text-slate-900">₹{pl.amountInRupees}</span>{" "}
                    <span className="text-slate-500">• {pl.categorySubType}</span>
                  </button>
                ))}
              </div>
            )}
          </form>
        </div>

        {/* 5. WHAT WE PROVIDE & OUR SERVICE PROVIDERS */}
        <section aria-labelledby="what-we-provide-heading" className="pt-4 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block rounded-full bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#E40000]">
              What We Provide
            </span>
            <h2
              id="what-we-provide-heading"
              className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight"
            >
              Everything You Need for Recharges &amp; Bill Payments
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Powered by Bharat Bill Payment System (BBPS) with verified national &amp; regional providers across India.
            </p>
          </div>

          {/* 3 Visual Feature Cards with Images */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WHAT_WE_PROVIDE.map((card) => (
              <article
                key={card.title}
                className="group rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col"
              >
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={card.image}
                    alt={card.alt}
                    width="480"
                    height="300"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-black/80 backdrop-blur-xs text-white px-3 py-1 text-xs font-bold tracking-wider uppercase">
                    {card.eyebrow}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                    <ul className="pt-1 space-y-1.5">
                      {card.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                          <CheckCircle2 className="h-4 w-4 text-[#E40000] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={card.to}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E40000] hover:text-black transition-colors pt-2.5 border-t border-slate-100"
                  >
                    {card.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Modern Supported Service Providers Showcase */}
          {billers.length > 0 && (() => {
            const FILTER_GROUPS = [
              { id: "ALL", label: `All (${billers.length})`, match: () => true },
              { id: "MOBILE", label: "Mobile Prepaid", match: (b) => b.billerCategory === "Mobile Prepaid" },
              { id: "DTH_OTT", label: "DTH & OTT", match: (b) => ["DTH", "Subscription"].includes(b.billerCategory) },
              { id: "UTILITIES", label: "Electricity & Gas", match: (b) => ["Electricity", "LPG Gas", "Prepaid Meter"].includes(b.billerCategory) },
              { id: "TRANSIT", label: "FASTag & Metro", match: (b) => ["Fastag", "NCMC Recharge"].includes(b.billerCategory) },
              { id: "FINANCE", label: "Cards & NPS", match: (b) => ["Credit Card", "National Pension System"].includes(b.billerCategory) },
            ];
            const activeGroup = FILTER_GROUPS.find((g) => g.id === providerFilter) || FILTER_GROUPS[0];
            const visibleBillers = billers.filter(activeGroup.match);

            return (
              <div className="rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_24px_rgba(15,23,42,0.04)] overflow-hidden">
                {/* Showcase Header + Interactive Filter Pills */}
                <div className="p-6 sm:p-8 border-b border-slate-100 bg-gradient-to-br from-white via-white to-[#F8F9FD] space-y-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Bharat Connect Verified Network • {billers.length} Active Billers
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                        Our Service Providers
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
                        Direct integration with India&apos;s top telecom, DTH, power, gas, transit, and financial billers — click any provider to pay instantly.
                      </p>
                    </div>

                    <Link
                      to="/recharge"
                      className="self-start lg:self-center inline-flex items-center gap-2 rounded-full bg-black hover:bg-[#E40000] text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors shrink-0"
                    >
                      Explore All Billers
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter service providers">
                    {FILTER_GROUPS.map((g) => {
                      const active = providerFilter === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setProviderFilter(g.id)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${active
                            ? "bg-[#E40000] text-white shadow-xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
                            }`}
                        >
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Modern Elevated Provider Cards Grid */}
                <div className="p-6 sm:p-8 bg-[#FAFBFD]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {visibleBillers.map((b) => {
                      const badge =
                        b.billerFetchRequiremet === "MANDATORY"
                          ? { label: "Auto Bill Fetch", cls: "bg-sky-50 text-sky-700 border-sky-200/80" }
                          : b.planMdmRequirement !== "NOT_SUPPORTED"
                            ? { label: "Live Plans", cls: "bg-[#FEF2F2] text-[#E40000] border-[#FECACA]" }
                            : b.billerSupportBillValidation === "MANDATORY"
                              ? { label: "Account Verify", cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80" }
                              : { label: "Instant Top-Up", cls: "bg-amber-50 text-amber-700 border-amber-200/80" };

                      const modesPreview = (b.billerPaymentModes || [])
                        .slice(0, 3)
                        .map((m) => m.name)
                        .join(" • ");

                      return (
                        <Link
                          key={b.billerId}
                          to={`/recharge?category=${encodeURIComponent(b.billerCategory)}&billerId=${b.billerId}`}
                          className="group relative rounded-2xl bg-white border border-slate-200/90 hover:border-[#E40000]/50 p-4 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_28px_rgba(228,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200"
                        >
                          {/* Top Row: Logo + Live Status & Capability */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="relative">
                              <OperatorLogo
                                billerId={b.billerId}
                                name={b.billerAliasName || b.billerName}
                                size="md"
                              />
                              <span
                                title="Active BBPS Biller"
                                className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"
                              />
                            </div>

                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </div>

                          {/* Middle: Provider Info */}
                          <div className="space-y-1">
                            <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#E40000] transition-colors truncate">
                              {b.billerAliasName || b.billerName}
                            </h4>
                            <p className="text-xs font-medium text-slate-500">
                              {b.billerCategory} · {b.billerCoverage}
                            </p>
                            {b.billerDescription && (
                              <p className="text-xs text-slate-500 line-clamp-2 pt-0.5 leading-relaxed">
                                {b.billerDescription}
                              </p>
                            )}
                          </div>

                          {/* Bottom Action Strip */}
                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                            <span className="text-slate-400 truncate">
                              {modesPreview || "UPI • Cards"}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-slate-900 group-hover:text-[#E40000] shrink-0 transition-colors">
                              Pay
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}
        </section>

        {/* 6. RECENT PAYMENTS (only when user has transactions) */}
        {recentTxns.length > 0 && (
          <div className="rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_24px_rgba(15,23,42,0.04)] p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Recent Payments
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Repeat a recent recharge or view full transaction history
                </p>
              </div>
              <Link
                to="/payments"
                className="text-xs font-bold uppercase tracking-wider text-[#E40000] hover:underline shrink-0"
              >
                View All →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {recentTxns.map((t) => (
                <div key={t._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <OperatorLogo billerId={t.billerId} name={t.billerName} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {t.billerName || t.billerId}
                      </p>
                      <p className="text-xs text-slate-500 font-mono truncate">
                        {t.inputParams?.[0]?.paramValue || t.customerInfo?.customerMobile}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3.5 shrink-0">
                    <span className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                      {formatRupeesFromPaise(t.amountInfo?.amount)}
                    </span>
                    <Link
                      to={`/recharge?category=${encodeURIComponent(t.billerCategory || "Mobile Prepaid")}&billerId=${t.billerId}`}
                      className="rounded-full border border-slate-900 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-900 hover:bg-slate-900 hover:text-white transition-colors"
                    >
                      Repeat
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
