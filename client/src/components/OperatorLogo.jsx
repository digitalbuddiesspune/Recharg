const OPERATOR_LOGO_MAP = {
  BILAVAIRTEL001: "/operators/airtel.png",
  JIO000000NAT01: "/operators/jio.png",
  VI0000000NAT01: "/operators/vi.png",
  BSNL00000NAT01: "/operators/bsnl.png",
  DISH00000NAT01: "/operators/dishtv.png",
  TATAPLAY0NAT01: "/operators/tataplay.png",
  MSEB00000MAH01: "/operators/msedcl.png",
  HPCL00000NAT01: "/operators/hpcl.png",
  FAST00000NAT01: "/operators/fastag.png",
  HDFC00000NAT01: "/operators/hdfc.png",
  ZEE500000NAT01: "/operators/zee5.png",
  NCMC00000NAT01: "/operators/dmrc.png",
  PMTR00000NAT01: "/operators/smart_meter.png",
  NATI00027NATIS: "/operators/nps.png",
};

export function getOperatorLogoUrl(billerId = "", name = "") {
  if (OPERATOR_LOGO_MAP[billerId]) {
    return OPERATOR_LOGO_MAP[billerId];
  }
  const upper = `${billerId} ${name}`.toUpperCase();
  if (upper.includes("AIRTEL")) return "/operators/airtel.png";
  if (upper.includes("JIO")) return "/operators/jio.png";
  if (upper.includes("VODAFONE") || upper.includes("VI ") || upper.includes("VI00")) {
    return "/operators/vi.png";
  }
  if (upper.includes("BSNL")) return "/operators/bsnl.png";
  if (upper.includes("DISH")) return "/operators/dishtv.png";
  if (upper.includes("TATA")) return "/operators/tataplay.png";
  if (upper.includes("MSEDCL") || upper.includes("MSEB") || upper.includes("MAHAVITARAN")) {
    return "/operators/msedcl.png";
  }
  if (upper.includes("HPCL") || upper.includes("HP GAS") || upper.includes("HINDUSTAN PETROLEUM")) {
    return "/operators/hpcl.png";
  }
  if (upper.includes("FAST") || upper.includes("ICICI")) return "/operators/fastag.png";
  if (upper.includes("HDFC")) return "/operators/hdfc.png";
  if (upper.includes("ZEE")) return "/operators/zee5.png";
  if (upper.includes("METRO") || upper.includes("NCMC") || upper.includes("DMRC")) {
    return "/operators/dmrc.png";
  }
  if (upper.includes("PREPAID METER") || upper.includes("SMART PREPAID") || upper.includes("PMTR")) {
    return "/operators/smart_meter.png";
  }
  if (upper.includes("NPS") || upper.includes("PENSION")) return "/operators/nps.png";
  return null;
}

export default function OperatorLogo({ billerId, name = "", size = "md" }) {
  const logoUrl = getOperatorLogoUrl(billerId, name);
  const dims =
    size === "sm"
      ? "h-8 w-8 p-1 rounded-lg"
      : size === "lg"
        ? "h-11 w-11 p-1.5 rounded-xl"
        : "h-10 w-10 p-1 rounded-xl";

  if (logoUrl) {
    return (
      <span
        className={`${dims} bg-white ring-1 ring-slate-200 inline-flex items-center justify-center shrink-0 shadow-2xs overflow-hidden`}
      >
        <img
          src={logoUrl}
          alt={name || billerId || "Operator logo"}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </span>
    );
  }

  const fallbackText = (name || billerId || "BP").slice(0, 3).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`${dims} bg-slate-900 text-white text-[10px] ring-1 ring-slate-200 inline-flex items-center justify-center font-bold tracking-tight shrink-0 shadow-2xs`}
    >
      {fallbackText}
    </span>
  );
}
