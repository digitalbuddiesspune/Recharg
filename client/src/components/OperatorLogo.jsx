const OPERATOR_THEMES = {
  BILAVAIRTEL001: { short: "airtel", bg: "bg-[#E40000]", text: "text-white", ring: "ring-red-200" },
  JIO000000NAT01: { short: "Jio", bg: "bg-[#0A2885]", text: "text-white", ring: "ring-blue-200" },
  VI0000000NAT01: { short: "Vi!", bg: "bg-gradient-to-br from-[#EE2737] to-[#FFC600]", text: "text-white", ring: "ring-rose-200" },
  BSNL00000NAT01: { short: "BSNL", bg: "bg-gradient-to-br from-[#0284C7] to-[#F59E0B]", text: "text-white", ring: "ring-sky-200" },
  DISH00000NAT01: { short: "dish", bg: "bg-gradient-to-br from-[#F36F21] to-[#FF9F1C]", text: "text-white", ring: "ring-orange-200" },
  TATAPLAY0NAT01: { short: "TATA", bg: "bg-gradient-to-br from-[#5B21B6] to-[#E11D48]", text: "text-white", ring: "ring-fuchsia-200" },
  MSEB00000MAH01: { short: "MSED", bg: "bg-gradient-to-br from-[#D97706] to-[#F59E0B]", text: "text-white", ring: "ring-amber-200" },
  HPCL00000NAT01: { short: "HP", bg: "bg-gradient-to-br from-[#002970] to-[#DC2626]", text: "text-white", ring: "ring-blue-200" },
  FAST00000NAT01: { short: "FAST", bg: "bg-gradient-to-br from-[#EA580C] to-[#002970]", text: "text-white", ring: "ring-orange-200" },
  HDFC00000NAT01: { short: "HDFC", bg: "bg-[#004C8F]", text: "text-white", ring: "ring-sky-200" },
  ZEE500000NAT01: { short: "ZEE5", bg: "bg-gradient-to-br from-[#1E1B4B] to-[#7C3AED]", text: "text-white", ring: "ring-violet-200" },
  NCMC00000NAT01: { short: "NCMC", bg: "bg-gradient-to-br from-[#0D9488] to-[#0284C7]", text: "text-white", ring: "ring-teal-200" },
  PMTR00000NAT01: { short: "MTR", bg: "bg-gradient-to-br from-[#0284C7] to-[#06B6D4]", text: "text-white", ring: "ring-cyan-200" },
  NATI00027NATIS: { short: "NPS", bg: "bg-gradient-to-br from-[#002970] to-[#047857]", text: "text-white", ring: "ring-emerald-200" },
};

export default function OperatorLogo({ billerId, name = "", size = "md" }) {
  const theme = OPERATOR_THEMES[billerId] || {
    short: (name || billerId || "BP").slice(0, 4).toUpperCase(),
    bg: "bg-[#002970]",
    text: "text-white",
    ring: "ring-slate-200",
  };

  const dims = size === "sm" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-[11px]";

  return (
    <span
      aria-hidden="true"
      className={`${dims} ${theme.bg} ${theme.text} ring-1 ${theme.ring} rounded-full inline-flex items-center justify-center font-bold tracking-tight shrink-0 shadow-2xs`}
    >
      {theme.short}
    </span>
  );
}
