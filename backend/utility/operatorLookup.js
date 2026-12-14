// Live Indian Telecom Operator & Circle Lookup
// Uses India API (https://api.dharun.dev/v1/phone/{mobile}) — free, no key required (600 req/min)
// Optional custom paid MNP provider override via OPERATOR_LOOKUP_URL + OPERATOR_LOOKUP_KEY in .env

const DHARUN_PHONE_API_BASE = "https://api.dharun.dev/v1/phone";

function mapOperatorToBiller(code = "", name = "") {
  const c = String(code).toUpperCase();
  const n = String(name).toLowerCase();

  if (c === "RJ" || n.includes("jio")) {
    return { billerId: "JIO000000NAT01", operator: "Jio" };
  }
  if (c === "AT" || n.includes("airtel")) {
    return { billerId: "BILAVAIRTEL001", operator: "Airtel" };
  }
  if (c === "VI" || n.includes("vodafone") || n.includes("idea") || n === "vi") {
    return { billerId: "VI0000000NAT01", operator: "Vi" };
  }
  if (c === "CG" || n.includes("bsnl") || n.includes("mtnl")) {
    return { billerId: "BSNL00000NAT01", operator: "BSNL" };
  }
  return { billerId: "JIO000000NAT01", operator: name || "Jio" };
}

function normalizeCircleName(circleName = "") {
  const raw = String(circleName).trim();
  const lower = raw.toLowerCase();
  if (lower.includes("mumbai")) return "Mumbai";
  if (lower.includes("maharashtra")) return "Maharashtra";
  if (lower.includes("delhi")) return "Delhi";
  if (lower.includes("karnataka")) return "Karnataka";
  if (lower.includes("gujarat")) return "Gujarat";
  if (lower.includes("tamil")) return "Tamil Nadu";
  if (lower.includes("kerala")) return "Kerala";
  return raw || "Maharashtra";
}

/**
 * Calls https://api.dharun.dev/v1/phone/{mobile} (free, no key needed)
 */
export async function lookupOperatorDharun(mobile) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${DHARUN_PHONE_API_BASE}/${encodeURIComponent(mobile)}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = await res.json();
    const d = json?.data;
    if (!d?.valid) return null;

    const mapped = mapOperatorToBiller(d.originalOperator?.code, d.originalOperator?.name);
    return {
      billerId: mapped.billerId,
      operator: mapped.operator,
      operatorFullName: d.originalOperator?.name || mapped.operator,
      operatorCode: d.originalOperator?.code || "",
      circle: normalizeCircleName(d.circle?.name),
      circleFullName: d.circle?.name || "",
      circleCode: d.circle?.code || "",
      series: d.series || mobile.slice(0, 4),
      e164: d.e164 || `+91${mobile}`,
      confidence: "live_api",
      source: "india_api_dharun",
      mnpNote: "Based on original TRAI series; you can change operator if ported via MNP.",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Optional paid MNP/HLR provider if OPERATOR_LOOKUP_URL is configured in .env
 */
export async function lookupOperatorExternal(mobile) {
  const url = process.env.OPERATOR_LOOKUP_URL;
  if (!url) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const target = url.includes("{mobile}")
      ? url.replace("{mobile}", encodeURIComponent(mobile))
      : `${url}${url.includes("?") ? "&" : "?"}mobile=${encodeURIComponent(mobile)}`;

    const res = await fetch(target, {
      headers: process.env.OPERATOR_LOOKUP_KEY
        ? { Authorization: `Bearer ${process.env.OPERATOR_LOOKUP_KEY}` }
        : {},
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const opStr = data?.operator || data?.Operator || data?.data?.originalOperator?.name;
    if (!opStr) return null;

    const mapped = mapOperatorToBiller(data?.operatorCode || data?.data?.originalOperator?.code, opStr);
    const circleRaw = data?.circle || data?.Circle || data?.data?.circle?.name || "Maharashtra";
    return {
      billerId: mapped.billerId,
      operator: mapped.operator,
      operatorFullName: opStr,
      circle: normalizeCircleName(circleRaw),
      circleFullName: circleRaw,
      confidence: "live_mnp",
      source: "external_mnp",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Offline fallback only if api.dharun.dev is temporarily unreachable
export function detectOperatorFallback(mobile) {
  const num = String(mobile || "").trim();
  const p2 = Number(num.slice(0, 2));
  if (num[0] === "6" || (p2 >= 70 && p2 <= 74) || (p2 >= 79 && p2 <= 89)) {
    return { billerId: "JIO000000NAT01", operator: "Jio", circle: "Maharashtra", confidence: "fallback", source: "offline_fallback" };
  }
  if (p2 >= 94 && p2 <= 95) {
    return { billerId: "BSNL00000NAT01", operator: "BSNL", circle: "Maharashtra", confidence: "fallback", source: "offline_fallback" };
  }
  if ((p2 >= 98 && p2 <= 99) || (p2 >= 75 && p2 <= 78)) {
    return { billerId: "BILAVAIRTEL001", operator: "Airtel", circle: "Mumbai", confidence: "fallback", source: "offline_fallback" };
  }
  return { billerId: "VI0000000NAT01", operator: "Vi", circle: "Maharashtra", confidence: "fallback", source: "offline_fallback" };
}
