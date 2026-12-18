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
    key: "Mobile Prepaid",
    label: "Mobile Prepaid",
    shortDesc: "Airtel, Jio, Vi plans",
    color: "bg-sky-50 text-sky-700 border-sky-200",
    badge: "Instant",
  },
  {
    key: "DTH",
    label: "DTH Recharge",
    shortDesc: "Dish TV, Tata Play",
    color: "bg-violet-50 text-violet-700 border-violet-200",
    badge: "HD Packs",
  },
  {
    key: "Electricity",
    label: "Electricity",
    shortDesc: "Fetch & pay power bills",
    color: "bg-amber-50 text-amber-700 border-amber-200",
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
    key: "Fastag",
    label: "FASTag",
    shortDesc: "Instant toll top-up",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    badge: "Verified",
  },
  {
    key: "Credit Card",
    label: "Credit Card",
    shortDesc: "Pay card dues safely",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    badge: "Auto Fetch",
  },
  {
    key: "Subscription",
    label: "OTT & Subs",
    shortDesc: "ZEE5 annual & club plans",
    color: "bg-pink-50 text-pink-700 border-pink-200",
    badge: "Plans",
  },
  {
    key: "NCMC Recharge",
    label: "Metro NCMC",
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
    key: "National Pension System",
    label: "NPS Pension",
    shortDesc: "Tier 1 & Tier 2 deposit",
    color: "bg-slate-100 text-slate-700 border-slate-200",
    badge: "Gov",
  },
];
