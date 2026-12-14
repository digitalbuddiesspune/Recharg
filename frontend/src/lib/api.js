const API_BASE = import.meta.env.VITE_API_BASE || "/api/bbps";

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

export const bbpsApi = {
  getMeta: () => request("/meta"),
  fetchBillerInfo: (body) => request("/biller-info", { method: "POST", body: JSON.stringify(body) }),
  listBillers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/billers${qs ? `?${qs}` : ""}`);
  },
  fetchBill: (body) => request("/bill-fetch", { method: "POST", body: JSON.stringify(body) }),
  payBill: (body) => request("/bill-pay", { method: "POST", body: JSON.stringify(body) }),
  listTransactions: (limit = 50) => request(`/transactions?limit=${limit}`),
  checkTransactionStatus: (body) =>
    request("/transaction-status", { method: "POST", body: JSON.stringify(body) }),
  registerComplaint: (body) =>
    request("/complaints/register", { method: "POST", body: JSON.stringify(body) }),
  trackComplaint: (body) =>
    request("/complaints/track", { method: "POST", body: JSON.stringify(body) }),
  listComplaints: () => request("/complaints"),
  validateBiller: (body) =>
    request("/bill-validate", { method: "POST", body: JSON.stringify(body) }),
  pullPlans: (body) => request("/plans/pull", { method: "POST", body: JSON.stringify(body) }),
  listPlans: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/plans${qs ? `?${qs}` : ""}`);
  },
  calculateCCF1: (body) =>
    request("/ccf1/calculate", { method: "POST", body: JSON.stringify(body) }),
  enquireDeposit: (body) =>
    request("/deposit-enquiry", { method: "POST", body: JSON.stringify(body) }),
  listPushNotifications: () => request("/push-notifications"),
  simulatePushNotification: (body) =>
    request("/push-notifications/simulate", { method: "POST", body: JSON.stringify(body) }),
};

export function formatRupeesFromPaise(paise) {
  const num = Number(paise || 0) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatINR(rupees) {
  const num = Number(rupees || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(num);
}
