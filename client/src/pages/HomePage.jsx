import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Copy,
  CreditCard,
  LifeBuoy,
  Loader2,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { portalApi, formatINR, formatRupeesFromPaise } from "../lib/api";
import CategoryIcon from "../components/CategoryIcon";
import OperatorLogo from "../components/OperatorLogo";
import {
  BMnemonic,
  BharatConnectLogo,
  BAssuredLogo,
} from "../components/BharatConnectMarks";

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

const SERVICE_MODULES = [
  {
    title: "Bill Payments",
    showBMnemonic: true,
    promoText: "Auto-detect Jio, Airtel, Vi & BSNL plans",
    moreTo: "/recharge?category=Mobile%20Prepaid",
    items: [
      { label: "Pay Bills", useBMnemonic: true, to: "/recharge?category=Electricity", lightSurface: true },
      { label: "Mobile Prepaid", category: "Mobile Prepaid", to: "/recharge?category=Mobile%20Prepaid", crimson: true },
      { label: "DTH Recharge", category: "DTH", to: "/recharge?category=DTH" },
      { label: "LPG Gas", category: "LPG Gas", to: "/recharge?category=LPG%20Gas" },
    ],
  },
  {
    title: "Transit, Cards & OTT",
    promoText: "Pay HDFC cards, FASTag & ZEE5 in 1 click",
    moreTo: "/recharge?category=Credit%20Card",
    items: [
      { label: "FASTag Recharge", category: "Fastag", to: "/recharge?category=Fastag" },
      { label: "Credit Card", category: "Credit Card", to: "/recharge?category=Credit%20Card", crimson: true },
      { label: "Metro NCMC", category: "NCMC Recharge", to: "/recharge?category=NCMC%20Recharge" },
      { label: "OTT & Subs", category: "Subscription", to: "/recharge?category=Subscription" },
    ],
  },
  {
    title: "Utilities & Support",
    promoText: "100% B-Assured · Track & raise NPCI tickets",
    moreTo: "/support",
    items: [
      { label: "Prepaid Meter", category: "Prepaid Meter", to: "/recharge?category=Prepaid%20Meter" },
      { label: "NPS Pension", category: "National Pension System", to: "/recharge?category=National%20Pension%20System" },
      { label: "Track Payment", icon: ReceiptText, to: "/payments" },
      { label: "Help & Tickets", icon: LifeBuoy, to: "/support", crimson: true },
    ],
  },
];

const HIGHLIGHTS = [
  {
    tag: "INSTANT",
    logoType: "mnemonic",
    title: "Zero Fee 5G Prepaid Packs",
    subtitle: "Jio, Airtel, Vi & BSNL · Live auto-detect",
    code: "5GFAST",
    gradient: "bg-gradient-to-br from-[#E40000] to-[#8C0000]",
    to: "/recharge?category=Mobile%20Prepaid",
  },
  {
    tag: "B-ASSURED",
    logoType: "assured",
    title: "Live Utility Bill Fetch",
    subtitle: "MSEDCL Electricity · HP Gas · HDFC Card",
    code: "BILLSAFE",
    gradient: "bg-gradient-to-br from-[#262934] to-[#0C0D12]",
    to: "/recharge?category=Electricity",
  },
  {
    tag: "1-TAP",
    logoType: "connect",
    title: "FASTag & Metro Top-Up",
    subtitle: "ICICI FASTag · Delhi Metro NCMC Card",
    code: "TRANSIT1",
    gradient: "bg-gradient-to-br from-[#1A1B22] via-[#5C0000] to-[#B30000]",
    to: "/recharge?category=Fastag",
  },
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

export default function HomePage({ meta }) {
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
  const [copiedCode, setCopiedCode] = useState("");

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

  const currentBalance = meta?.stats?.currentBalance ?? 0;
  const billerCount = meta?.stats?.billerCount ?? billers.length;
  const txnCount = meta?.stats?.txnCount ?? recentTxns.length;
  const modeLabel = (meta?.mode || "sandbox").toUpperCase();
  const progressPct = Math.min(100, Math.max(16, Math.round((txnCount / 20) * 100)));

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

  function copyHighlightCode(code) {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 1800);
  }

  return (
    <div className="w-full">
      {/* 1. HERO: CLEAN COPY LEFT + METALLIC DARK CARD INSIDE CURVED CRIMSON PANEL RIGHT */}
      <section className="relative w-full bg-white border-b border-slate-200/80 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[410px]">
          {/* Left: Clean Hero Copy + Black CTA + Carousel Controls */}
          <div className="lg:col-span-6 px-5 sm:px-6 lg:pl-24 lg:pr-10 pt-7 pb-5 lg:py-14 flex flex-col justify-between gap-6 lg:gap-8 z-10">
            <div className="space-y-3 sm:space-y-4 max-w-lg">
              <div className="inline-flex items-center gap-2.5 rounded-full bg-white border border-slate-200 shadow-xs px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#111318]">
                <BMnemonic variant="primary" className="h-7 w-auto" />
                Bill Payments · Bharat Connect
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111318] leading-tight">
                {slide.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {slide.subtitle}
              </p>
              <div className="pt-1 sm:pt-2">
                <Link
                  to={slide.to}
                  className="inline-flex items-center justify-center rounded-xl bg-[#111318] hover:bg-[#E40000] text-white px-6 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  {slide.cta}
                </Link>
              </div>
            </div>

            {/* Desktop Carousel Controls */}
            <div className="hidden lg:flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="h-8 w-8 rounded-full bg-[#111318] hover:bg-[#E40000] text-white flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold text-slate-600 tabular-nums">
                {slideIdx + 1}/{HERO_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="h-8 w-8 rounded-full bg-[#111318] hover:bg-[#E40000] text-white flex items-center justify-center transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right: Curved Crimson-to-Black Panel with Metallic Dark Recharg Card */}
          <div className="lg:col-span-6 relative bg-gradient-to-br from-[#181920] via-[#9E0000] to-[#E40000] flex flex-col items-center justify-center pt-16 pb-7 px-5 sm:px-10 lg:py-10 lg:pr-24 overflow-hidden">
            <svg
              viewBox="0 0 420 90"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="lg:hidden absolute top-0 left-0 w-full h-14 text-white fill-current pointer-events-none z-10"
            >
              <path d="M0,0 L420,0 L420,25 C315,-10 185,95 0,68 Z" />
            </svg>

            <svg
              viewBox="0 0 120 420"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden lg:block absolute left-0 top-0 h-full w-24 text-white fill-current pointer-events-none z-10"
            >
              <path d="M0,0 L85,0 C115,90 25,210 55,330 C68,375 35,405 18,420 L0,420 Z" />
            </svg>

            {/* Metallic Jet-Black Hero Card inside the curved crimson panel */}
            <div className="relative z-10 w-full max-w-md lg:ml-12">
              <div className="ink-hero-card rounded-[22px] border border-white/15 p-5 sm:p-6 text-white shadow-2xl">
                {/* Top specular sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-br from-white/15 via-white/3 to-transparent"
                />
                {/* Subtle crimson ambient orb */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-[#E40000]/30 blur-xl"
                />

                <div className="relative z-10 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className="h-6 w-6 rounded-full bg-[#E40000] flex items-center justify-center">
                          <Zap className="h-3.5 w-3.5 fill-white text-white" />
                        </span>
                        <span className="text-sm font-black tracking-tight">recharg</span>
                      </div>
                      <div className="h-6 w-9 rounded-md bg-gradient-to-br from-[#DCCFA2] to-[#B5A572]" />
                    </div>

                    <div className="text-right space-y-1.5">
                      <div className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 shadow-sm">
                        <BMnemonic variant="primary" className="h-7 w-auto" />
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#111318]">
                          Pay Bill
                        </p>
                      </div>
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="rounded bg-[#E40000] px-2 py-0.5 text-[10px] font-extrabold tracking-wide">
                          {modeLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-white/60 font-medium">Available wallet balance</p>
                    <p className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums mt-0.5">
                      {formatINR(currentBalance)}
                    </p>
                    <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#E40000]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-white/60 font-semibold">
                      <span>{txnCount} completed payments</span>
                      <span>{billerCount} verified billers live</span>
                    </div>
                  </div>

                  {/* Inset bottom action strip */}
                  <div className="rounded-2xl bg-white/8 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">Instant BBPS &amp; 5G Packs</p>
                      <p className="text-[11px] text-white/60 truncate">
                        Auto-detect operator · Instant receipt
                      </p>
                    </div>
                    <Link
                      to={slide.to}
                      className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white hover:bg-red-50 text-[#111318] px-3.5 py-2 text-xs font-extrabold transition-colors"
                    >
                      <span>Pay Now</span>
                      <ChevronRight className="h-3.5 w-3.5 text-[#E40000]" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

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

      {/* MAIN CONTENT CONTAINER */}
      <div className="w-full px-4 sm:px-6 lg:px-24 py-7 sm:py-9 space-y-8">
        {/* 2. THREE ELEVATED 3D INK SERVICE SECTION MODULES (mirrors DadapayApp & Recharg Flutter) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111318] tracking-tight">
                Recharge or pay a bill
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Pick any Bharat Connect category — instant confirmation &amp; B-Assured receipts
              </p>
            </div>
            <Link
              to="/recharge"
              className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 hover:border-[#E40000] shadow-xs text-[#111318] hover:text-[#E40000] px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-colors self-start sm:self-auto"
            >
              <BMnemonic variant="primary" className="h-6 w-auto" />
              <span>Pay Bills →</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {SERVICE_MODULES.map((mod) => (
              <div
                key={mod.title}
                className="surface-card rounded-[20px] p-5 flex flex-col justify-between gap-5"
              >
                <div>
                  {/* Crimson-Black Accent Bar + Section Title */}
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
                      <h3 className="text-base font-extrabold text-[#111318] tracking-tight">
                        {mod.title}
                      </h3>
                    </div>
                    {mod.showBMnemonic && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 shadow-2xs px-3 py-1 text-xs font-extrabold text-[#111318]">
                        <BMnemonic variant="primary" className="h-6 w-auto" />
                        Pay Bill
                      </span>
                    )}
                  </div>

                  {/* 4-Col Glossy 3D Domed Icon Grid */}
                  <div className="grid grid-cols-4 gap-2">
                    {mod.items.map((item) => {
                      const CustomIcon = item.icon;
                      return (
                        <Link
                          key={item.label}
                          to={item.to}
                          className="group flex flex-col items-center text-center gap-2"
                        >
                          <span
                            className={`h-14 w-14 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 ${
                              item.lightSurface
                                ? "bg-white border-2 border-slate-200 shadow-[0_6px_16px_rgba(17,19,24,0.12)]"
                                : item.crimson
                                  ? "ink-tile-crimson text-white"
                                  : "ink-tile text-white"
                            }`}
                          >
                            {item.useBMnemonic ? (
                              <BMnemonic variant="primary" className="h-10 w-auto relative z-10" />
                            ) : CustomIcon ? (
                              <CustomIcon className="h-5 w-5 relative z-10" aria-hidden="true" />
                            ) : (
                              <CategoryIcon category={item.category} className="h-5 w-5 relative z-10" />
                            )}
                          </span>
                          <span className="text-xs font-semibold text-[#111318] group-hover:text-[#E40000] leading-tight transition-colors">
                            {item.label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Soft-Gray Promo Strip + Jet-Black "More ›" Pill */}
                <Link
                  to={mod.moreTo}
                  className="group rounded-[14px] bg-[#F1F2F5] hover:bg-[#EAECEF] pl-3.5 pr-1.5 py-1.5 flex items-center justify-between gap-2.5 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-4 w-4 text-[#E40000] shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold text-[#111318] truncate">
                      {mod.promoText}
                    </span>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-0.5 rounded-[10px] bg-[#111318] group-hover:bg-[#E40000] text-white px-3 py-1.5 text-xs font-extrabold transition-colors">
                    More
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 3. DARK CRIMSON FEATURE BANNER + QUICK RECHARGE & AUTO-OPERATOR BAR */}
        <section className="space-y-4">
          <div className="crimson-hero-card rounded-[20px] p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/70">
                LIVE · AUTO OPERATOR DETECT
              </p>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                Instant Mobile &amp; DTH Packs in 1 Tap
              </h2>
              <p className="text-xs sm:text-sm text-white/80">
                Type your 10-digit mobile number below — your telecom operator &amp; circle auto-fetch immediately.
              </p>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
              <span className="h-14 w-14 rounded-full bg-white shadow-md flex items-center justify-center shrink-0">
                <BMnemonic variant="primary" className="h-9 w-auto" />
              </span>
              <Link
                to="/recharge?category=Mobile%20Prepaid"
                className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-red-50 text-[#111318] px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-colors"
              >
                Recharge Now
                <ChevronRight className="h-4 w-4 text-[#E40000]" />
              </Link>
            </div>
          </div>

          <div className="surface-card rounded-[20px] p-5 sm:p-6 space-y-4">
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
                    className={`pb-2.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? "border-[#E40000] text-[#E40000]"
                        : "border-transparent text-slate-500 hover:text-[#111318]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleQuickSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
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
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 placeholder:text-slate-400 font-mono"
                  />
                </div>

                <div className="md:col-span-3">
                  <label htmlFor="q-biller" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Operator {detectedInfo ? "(Auto-detected)" : ""}
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-2.5 py-1 bg-white">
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

                <div className="md:col-span-2">
                  <span className="block text-xs font-medium text-slate-700 mb-1.5">
                    {selectedBiller?.billerFetchRequiremet === "MANDATORY" ? "Bill" : "Starts From"}
                  </span>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 tabular-nums">
                    {selectedBiller?.billerFetchRequiremet === "MANDATORY" ? "Auto Fetch" : `₹${quickAmount}`}
                  </div>
                </div>

                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#111318] hover:bg-[#E40000] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition-colors"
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
        </section>

        {/* 4. HIGHLIGHTS FOR YOU (3 Glossy Crimson & Jet-Black Offer Cards) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111318] tracking-tight">
                Highlights for You
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Fastest BBPS corridors &amp; instant benefit codes
              </p>
            </div>
            <Link
              to="/recharge"
              className="text-xs font-bold uppercase tracking-wider text-[#E40000] hover:underline"
            >
              Explore →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HIGHLIGHTS.map((h) => (
              <div
                key={h.code}
                className={`relative overflow-hidden rounded-[20px] p-5 text-white shadow-md flex flex-col justify-between gap-4 ${h.gradient}`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full bg-white/10"
                />
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="h-9 w-9 rounded-full bg-white/18 flex items-center justify-center shrink-0">
                    <CreditCard className="h-4 w-4 text-white" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1 shadow-sm">
                    {h.logoType === "assured" ? (
                      <BAssuredLogo variant="primary" className="h-7 w-auto" />
                    ) : h.logoType === "connect" ? (
                      <BharatConnectLogo variant="primary" className="h-6 w-auto" />
                    ) : (
                      <>
                        <BMnemonic variant="primary" className="h-4 w-auto" />
                        <span className="text-[10px] font-extrabold tracking-wider text-[#111318]">
                          {h.tag}
                        </span>
                      </>
                    )}
                  </span>
                </div>

                <div className="relative z-10 space-y-1">
                  <h3 className="text-base font-extrabold leading-snug">{h.title}</h3>
                  <p className="text-xs text-white/80">{h.subtitle}</p>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => copyHighlightCode(h.code)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-xs font-mono font-bold transition-colors"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedCode === h.code ? "Copied!" : h.code}
                  </button>
                  <Link
                    to={h.to}
                    className="inline-flex items-center gap-1 text-xs font-extrabold hover:underline"
                  >
                    Open now
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. WHAT WE PROVIDE (with all 3 cohesive .webp banners) */}
        <section aria-labelledby="what-we-provide-heading" className="pt-2 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block rounded-full bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#E40000]">
              What We Provide
            </span>
            <h2
              id="what-we-provide-heading"
              className="text-xl sm:text-2xl font-bold text-[#111318] tracking-tight"
            >
              Everything You Need for Recharges &amp; Bill Payments
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Powered by Bharat Bill Payment System (BBPS) with verified national &amp; regional providers across India.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WHAT_WE_PROVIDE.map((card) => (
              <article
                key={card.title}
                className="group surface-card rounded-[20px] hover:shadow-md transition-all overflow-hidden flex flex-col"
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
                  <span className="absolute top-3 left-3 rounded-full bg-[#111318]/85 backdrop-blur-xs text-white px-3 py-1 text-xs font-bold tracking-wider uppercase">
                    {card.eyebrow}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-[#111318] leading-snug">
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
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E40000] hover:text-[#111318] transition-colors pt-2.5 border-t border-slate-100"
                  >
                    {card.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* 6. MODERN SERVICE PROVIDERS SHOWCASE */}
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
              <div className="surface-card rounded-3xl overflow-hidden">
                <div className="p-6 sm:p-8 border-b border-slate-100 bg-gradient-to-br from-white via-white to-[#F8F9FD] space-y-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Bharat Connect Verified Network • {billers.length} Active Billers
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-[#111318] tracking-tight">
                        Our Service Providers
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
                        Direct integration with India&apos;s top telecom, DTH, power, gas, transit, and financial billers — click any provider to pay instantly.
                      </p>
                    </div>

                    <Link
                      to="/recharge"
                      className="self-start lg:self-center inline-flex items-center gap-2 rounded-full bg-[#111318] hover:bg-[#E40000] text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors shrink-0"
                    >
                      Explore All Billers
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>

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
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                            active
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

                <div className="p-6 sm:p-8 bg-[#FAFBFD]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {visibleBillers.map((b) => {
                      const badge =
                        b.billerFetchRequiremet === "MANDATORY"
                          ? { label: "Auto Bill Fetch", cls: "bg-slate-100 text-[#111318] border-slate-200" }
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

                          <div className="space-y-1">
                            <h4 className="text-sm font-bold text-[#111318] group-hover:text-[#E40000] transition-colors truncate">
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

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                            <span className="text-slate-400 truncate">
                              {modesPreview || "UPI • Cards"}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-[#111318] group-hover:text-[#E40000] shrink-0 transition-colors">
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

        {/* 7. RECENT PAYMENTS */}
        {recentTxns.length > 0 && (
          <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#111318] tracking-tight">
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
                      <p className="text-sm font-bold text-[#111318] truncate">
                        {t.billerName || t.billerId}
                      </p>
                      <p className="text-xs text-slate-500 font-mono truncate">
                        {t.inputParams?.[0]?.paramValue || t.customerInfo?.customerMobile}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3.5 shrink-0">
                    <span className="text-sm sm:text-base font-bold text-[#111318] tabular-nums">
                      {formatRupeesFromPaise(t.amountInfo?.amount)}
                    </span>
                    <Link
                      to={`/recharge?category=${encodeURIComponent(t.billerCategory || "Mobile Prepaid")}&billerId=${t.billerId}`}
                      className="rounded-full border border-[#111318] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#111318] hover:bg-[#111318] hover:text-white transition-colors"
                    >
                      Repeat
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
