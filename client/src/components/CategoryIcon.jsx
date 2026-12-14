import {
  Smartphone,
  Tv,
  Zap,
  Flame,
  Car,
  CreditCard,
  PlayCircle,
  TrainFront,
  Gauge,
  Landmark,
} from "lucide-react";

const ICONS = {
  "Mobile Prepaid": Smartphone,
  DTH: Tv,
  Electricity: Zap,
  "LPG Gas": Flame,
  Fastag: Car,
  "Credit Card": CreditCard,
  Subscription: PlayCircle,
  "NCMC Recharge": TrainFront,
  "Prepaid Meter": Gauge,
  "National Pension System": Landmark,
};

export const CATEGORY_ICON_STYLES = {
  "Mobile Prepaid": "bg-gradient-to-br from-[#E0F7FF] to-[#BAE6FD] text-[#002970] border-[#7DD3FC]/60",
  DTH: "bg-gradient-to-br from-[#EDE9FE] to-[#DDD6FE] text-[#5B21B6] border-[#C4B5FD]/60",
  Electricity: "bg-gradient-to-br from-[#FEF3C7] to-[#FDE68A] text-[#B45309] border-[#FCD34D]/60",
  "LPG Gas": "bg-gradient-to-br from-[#FFEDD5] to-[#FED7AA] text-[#C2410C] border-[#FDBA74]/60",
  Fastag: "bg-gradient-to-br from-[#D1FAE5] to-[#A7F3D0] text-[#047857] border-[#6EE7B7]/60",
  "Credit Card": "bg-gradient-to-br from-[#E0E7FF] to-[#C7D2FE] text-[#3730A3] border-[#A5B4FC]/60",
  Subscription: "bg-gradient-to-br from-[#FCE7F3] to-[#FBCFE8] text-[#BE185D] border-[#F9A8D4]/60",
  "NCMC Recharge": "bg-gradient-to-br from-[#CCFBF1] to-[#99F6E4] text-[#0F766E] border-[#5EEAD4]/60",
  "Prepaid Meter": "bg-gradient-to-br from-[#CFFAFE] to-[#A5F3FC] text-[#0E7490] border-[#67E8F9]/60",
  "National Pension System": "bg-gradient-to-br from-[#E2E8F0] to-[#CBD5E1] text-[#002970] border-[#94A3B8]/60",
};

export default function CategoryIcon({ category, className = "h-4 w-4" }) {
  const Icon = ICONS[category] || Zap;
  return <Icon className={className} aria-hidden="true" />;
}
