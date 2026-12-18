const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const API_BASE = BACKEND_URL ? `${BACKEND_URL}/api/bbps` : "/api/bbps";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export const portalApi = {
  getMeta: () => request("/meta"),
  listBillers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/billers${qs ? `?${qs}` : ""}`);
  },
  listPlans: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/plans${qs ? `?${qs}` : ""}`);
  },
  pullPlans: (billerIds) =>
    request("/plans/pull", { method: "POST", body: JSON.stringify({ billerIds }) }),
  validateAccount: (body) =>
    request("/bill-validate", { method: "POST", body: JSON.stringify(body) }),
  fetchBill: (body) =>
    request("/bill-fetch", { method: "POST", body: JSON.stringify(body) }),
  calculateCCF1: (body) =>
    request("/ccf1/calculate", { method: "POST", body: JSON.stringify(body) }),
  payBill: (body) =>
    request("/bill-pay", { method: "POST", body: JSON.stringify(body) }),
  listTransactions: (limit = 50) => request(`/transactions?limit=${limit}`),
  trackTransaction: (body) =>
    request("/transaction-status", { method: "POST", body: JSON.stringify(body) }),
  sendTxnSearchOtp: (mobile) =>
    request("/transaction-status/send-otp", {
      method: "POST",
      body: JSON.stringify({ mobile }),
    }),
  verifyTxnSearchOtp: (mobile, otp) =>
    request("/transaction-status/verify-otp", {
      method: "POST",
      body: JSON.stringify({ mobile, otp }),
    }),
  registerComplaint: (body) =>
    request("/complaints/register", { method: "POST", body: JSON.stringify(body) }),
  trackComplaint: (complaintId, complaintType = "Transaction") =>
    request("/complaints/track", {
      method: "POST",
      body: JSON.stringify({ complaintType, complaintId }),
    }),
  listComplaints: () => request("/complaints"),
  enquireWallet: (body) =>
    request("/deposit-enquiry", { method: "POST", body: JSON.stringify(body) }),
  listRefundUpdates: () => request("/push-notifications"),
  lookupOperator: (mobile) =>
    request("/operator-lookup", { method: "POST", body: JSON.stringify({ mobile }) }),
};

export function formatRupeesFromPaise(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(paise || 0) / 100);
}

export function formatINR(rupees) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(rupees || 0));
}

export const SERVICE_CATEGORIES = [
  {
    key: "Agent Collection",
    label: "Agent Collection",
    shortDesc: "Agent cash & collections",
    color: "bg-slate-50 text-slate-700 border-slate-200",
    badge: "BBPS",
  },
  {
    key: "Broadband Postpaid",
    label: "Broadband Postpaid",
    shortDesc: "Fiber & broadband bills",
    color: "bg-sky-50 text-sky-700 border-sky-200",
    badge: "Auto Fetch",
  },
  {
    key: "Cable TV",
    label: "Cable TV",
    shortDesc: "Cable & TV subscriptions",
    color: "bg-purple-50 text-purple-700 border-purple-200",
    badge: "Instant",
  },
  {
    key: "Clubs and Associations",
    label: "Clubs and Associations",
    shortDesc: "Club & association dues",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    badge: "Auto Fetch",
  },
  {
    key: "Credit Card",
    label: "Credit Card",
    shortDesc: "Pay card dues safely",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    badge: "Auto Fetch",
  },
  {
    key: "DTH",
    label: "DTH",
    shortDesc: "Dish TV, Tata Play",
    color: "bg-violet-50 text-violet-700 border-violet-200",
    badge: "HD Packs",
  },
  {
    key: "eChallan",
    label: "eChallan",
    shortDesc: "Traffic & e-challan dues",
    color: "bg-rose-50 text-rose-700 border-rose-200",
    badge: "Auto Fetch",
  },
  {
    key: "Education Fees",
    label: "Education Fees",
    shortDesc: "School & college fees",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    badge: "Auto Fetch",
  },
  {
    key: "Electricity",
    label: "Electricity",
    shortDesc: "Fetch & pay power bills",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    badge: "Auto Fetch",
  },
  {
    key: "EV Recharge",
    label: "EV Recharge",
    shortDesc: "Electric vehicle charging",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    badge: "Instant",
  },
  {
    key: "Fastag",
    label: "Fastag",
    shortDesc: "Instant toll top-up",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    badge: "Verified",
  },
  {
    key: "Fleet Card Recharge",
    label: "Fleet Card Recharge",
    shortDesc: "Commercial fleet cards",
    color: "bg-teal-50 text-teal-700 border-teal-200",
    badge: "Instant",
  },
  {
    key: "Gas",
    label: "Gas",
    shortDesc: "Piped PNG gas bills",
    color: "bg-orange-50 text-orange-700 border-orange-200",
    badge: "Auto Fetch",
  },
  {
    key: "Donation",
    label: "Donation",
    shortDesc: "Charitable & trust giving",
    color: "bg-pink-50 text-pink-700 border-pink-200",
    badge: "Verified",
  },
  {
    key: "Forex",
    label: "Forex",
    shortDesc: "Forex card & services",
    color: "bg-cyan-50 text-cyan-700 border-cyan-200",
    badge: "Verified",
  },
  {
    key: "Housing Society",
    label: "Housing Society",
    shortDesc: "Society maintenance bills",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    badge: "Auto Fetch",
  },
  {
    key: "Insurance",
    label: "Insurance",
    shortDesc: "Life, health & motor premium",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    badge: "Auto Fetch",
  },
  {
    key: "Landline Postpaid",
    label: "Landline Postpaid",
    shortDesc: "Fixed landline phone bills",
    color: "bg-slate-50 text-slate-700 border-slate-200",
    badge: "Auto Fetch",
  },
  {
    key: "Loan Repayment",
    label: "Loan Repayment",
    shortDesc: "EMI & loan repayments",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    badge: "Auto Fetch",
  },
  {
    key: "LPG Gas",
    label: "LPG Gas",
    shortDesc: "Book & pay HP Gas",
    color: "bg-orange-50 text-orange-700 border-orange-200",
    badge: "Auto Fetch",
  },
  {
    key: "Mobile Postpaid",
    label: "Mobile Postpaid",
    shortDesc: "Postpaid mobile bills",
    color: "bg-sky-50 text-sky-700 border-sky-200",
    badge: "Auto Fetch",
  },
  {
    key: "Mobile Prepaid",
    label: "Mobile Prepaid",
    shortDesc: "Airtel, Jio, Vi plans",
    color: "bg-sky-50 text-sky-700 border-sky-200",
    badge: "Instant",
  },
  {
    key: "Municipal Services",
    label: "Municipal Services",
    shortDesc: "Civic & municipal fees",
    color: "bg-slate-100 text-slate-700 border-slate-200",
    badge: "Gov",
  },
  {
    key: "Municipal Taxes",
    label: "Municipal Taxes",
    shortDesc: "Property & civic taxes",
    color: "bg-slate-100 text-slate-700 border-slate-200",
    badge: "Gov",
  },
  {
    key: "National Pension System",
    label: "National Pension System",
    shortDesc: "Tier 1 & Tier 2 deposit",
    color: "bg-slate-100 text-slate-700 border-slate-200",
    badge: "Gov",
  },
  {
    key: "NCMC Recharge",
    label: "NCMC Recharge",
    shortDesc: "Delhi Metro mobility card",
    color: "bg-teal-50 text-teal-700 border-teal-200",
    badge: "Top-Up",
  },
  {
    key: "Prepaid Meter",
    label: "Prepaid Meter",
    shortDesc: "Smart meter recharge",
    color: "bg-cyan-50 text-cyan-700 border-cyan-200",
    badge: "Top-Up",
  },
  {
    key: "Rental",
    label: "Rental",
    shortDesc: "Rent & lease payments",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    badge: "Verified",
  },
  {
    key: "Subscription",
    label: "Subscription",
    shortDesc: "ZEE5 annual & club plans",
    color: "bg-pink-50 text-pink-700 border-pink-200",
    badge: "Plans",
  },
  {
    key: "Water",
    label: "Water",
    shortDesc: "Water utility board bills",
    color: "bg-cyan-50 text-cyan-700 border-cyan-200",
    badge: "Auto Fetch",
  },
];
