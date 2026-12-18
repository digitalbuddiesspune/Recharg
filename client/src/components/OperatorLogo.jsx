const OPERATOR_LOGO_MAP = {
  BILAVAIRTEL001: "/operators/airtel.png",
  AIRTBB000NAT01: "/operators/airtel.png",
  JIO000000NAT01: "/operators/jio.png",
  JIOPOST00NAT01: "/operators/jio.png",
  VI0000000NAT01: "/operators/vi.png",
  BSNL00000NAT01: "/operators/bsnl.png",
  BSNLLL000NAT01: "/operators/bsnl.png",
  DISH00000NAT01: "/operators/dishtv.png",
  TATAPLAY0NAT01: "/operators/tataplay.png",
  EVCH00000NAT01: "/operators/tata_power_ev.png",
  MSEB00000MAH01: "/operators/msedcl.png",
  HPCL00000NAT01: "/operators/hpcl.png",
  FLET00000NAT01: "/operators/hpcl.png",
  FAST00000NAT01: "/operators/fastag.png",
  HDFC00000NAT01: "/operators/hdfc.png",
  HDFCLN000NAT01: "/operators/hdfc.png",
  ZEE500000NAT01: "/operators/zee5.png",
  NCMC00000NAT01: "/operators/dmrc.png",
  PMTR00000NAT01: "/operators/smart_meter.png",
  NATI00027NATIS: "/operators/nps.png",
  AGNT00000NAT01: "/operators/agent_collect.png",
  HATHCTV00NAT01: "/operators/hathway.png",
  CLUB00000NAT01: "/operators/clubs.png",
  ECHL00000NAT01: "/operators/echallan.png",
  EDUC00000NAT01: "/operators/education.png",
  MGLG00000MAH01: "/operators/mgl.png",
  DONA00000NAT01: "/operators/donation.png",
  FORX00000NAT01: "/operators/forex.png",
  HSOC00000NAT01: "/operators/nobrokerhood.png",
  LICI00000NAT01: "/operators/lic.png",
  MCGM00000MAH01: "/operators/bmc.png",
  PMCT00000MAH01: "/operators/pmc.png",
  RENT00000NAT01: "/operators/rental.png",
  DJBW00000DEL01: "/operators/djb.png",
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
  if (upper.includes("TATA POWER") || upper.includes("EZ CHARGE") || upper.includes("EVCH")) {
    return "/operators/tata_power_ev.png";
  }
  if (upper.includes("TATA")) return "/operators/tataplay.png";
  if (upper.includes("MSEDCL") || upper.includes("MSEB") || upper.includes("MAHAVITARAN")) {
    return "/operators/msedcl.png";
  }
  if (
    upper.includes("HPCL") ||
    upper.includes("HP GAS") ||
    upper.includes("HINDUSTAN PETROLEUM") ||
    upper.includes("DRIVETRACK") ||
    upper.includes("FLEET")
  ) {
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
  if (upper.includes("AGENT")) return "/operators/agent_collect.png";
  if (upper.includes("HATHWAY")) return "/operators/hathway.png";
  if (upper.includes("CLUB")) return "/operators/clubs.png";
  if (upper.includes("CHALLAN") || upper.includes("ECHL")) return "/operators/echallan.png";
  if (upper.includes("EDUCATION") || upper.includes("EDUC")) return "/operators/education.png";
  if (upper.includes("MAHANAGAR") || upper.includes("MGLG")) return "/operators/mgl.png";
  if (upper.includes("DONATION") || upper.includes("RELIEF")) return "/operators/donation.png";
  if (upper.includes("FOREX") || upper.includes("FORX")) return "/operators/forex.png";
  if (upper.includes("SOCIETY") || upper.includes("NOBROKERHOOD") || upper.includes("HSOC")) {
    return "/operators/nobrokerhood.png";
  }
  if (upper.includes("LIC") || upper.includes("INSURANCE")) return "/operators/lic.png";
  if (upper.includes("BMC") || upper.includes("MCGM")) return "/operators/bmc.png";
  if (upper.includes("PUNE MUNICIPAL") || upper.includes("PMCT")) return "/operators/pmc.png";
  if (upper.includes("RENT")) return "/operators/rental.png";
  if (upper.includes("DELHI JAL") || upper.includes("DJB")) return "/operators/djb.png";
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
