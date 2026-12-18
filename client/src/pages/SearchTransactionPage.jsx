import { Link } from "react-router-dom";
import { ArrowLeft, History } from "lucide-react";
import { BharatConnectLogo } from "../components/BharatConnectMarks";
import TransactionSearchSection from "../components/TransactionSearchSection";

export default function SearchTransactionPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-6 space-y-5">
      {/* Stage 2 mandatory Bharat Connect logo positioned top-right on clean white */}
      <div className="surface-card rounded-[22px] overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#111318] via-[#E40000] to-[#111318]" />
        <div className="p-5 sm:p-6 bg-white flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <Link
              to="/payments"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#E40000]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Payment History
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111318]">
              Transaction History
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Search Bharat Connect transactions by B-Connect TXN ID or Mobile Number &amp; Date Range (with OTP authentication).
            </p>
          </div>
          <BharatConnectLogo variant="primary" className="h-10 sm:h-12 w-auto shrink-0" />
        </div>
      </div>

      <TransactionSearchSection title="Search Transaction" />

      <div className="flex items-center justify-end">
        <Link
          to="/payments"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E40000] hover:underline"
        >
          <History className="h-3.5 w-3.5" />
          View Full Payment History Table
        </Link>
      </div>
    </div>
  );
}
