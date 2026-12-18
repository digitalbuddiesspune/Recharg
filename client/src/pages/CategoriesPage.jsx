import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, Search, X } from "lucide-react";
import { portalApi, SERVICE_CATEGORIES } from "../lib/api";
import CategoryIcon from "../components/CategoryIcon";
import OperatorLogo from "../components/OperatorLogo";
import { BharatConnectLogo } from "../components/BharatConnectMarks";

/**
 * Screen (b): Categories screen — displays all Bharat Connect categories
 * with the single official Bharat Connect logo at the top-right corner.
 */
export default function CategoriesPage() {
  const [billers, setBillers] = useState([]);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    portalApi.listBillers().then((res) => {
      if (res.ok) setBillers(res.data.billers || []);
    });
  }, []);

  const q = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!q) return SERVICE_CATEGORIES;
    return SERVICE_CATEGORIES.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.key.toLowerCase().includes(q) ||
        (c.shortDesc || "").toLowerCase().includes(q)
    );
  }, [q]);

  const matchingBillers = useMemo(() => {
    if (!q) return [];
    return billers.filter(
      (b) =>
        (b.billerName || "").toLowerCase().includes(q) ||
        (b.billerAliasName || "").toLowerCase().includes(q) ||
        (b.billerCategory || "").toLowerCase().includes(q)
    );
  }, [billers, q]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-24 py-6 space-y-5">
      {/* Header Card with SINGLE Bharat Connect Logo at Top-Right */}
      <div className="surface-card rounded-[22px] overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#111318] via-[#E40000] to-[#111318]" />
        <div className="p-5 sm:p-6 bg-white space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#E40000] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Home
              </Link>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111318]">
                  All Bill Payment Categories
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    if (searchOpen) {
                      setSearchOpen(false);
                      setQuery("");
                    } else {
                      setSearchOpen(true);
                    }
                  }}
                  aria-label={searchOpen ? "Close category search" : "Search categories or billers"}
                  className="h-9 w-9 rounded-full border border-slate-200 bg-slate-50 hover:bg-[#FEF2F2] hover:text-[#E40000] text-slate-700 inline-flex items-center justify-center transition-colors shrink-0"
                >
                  {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Choose a Bharat Connect category below to fetch and pay your bill.
              </p>
            </div>
            <BharatConnectLogo
              variant="primary"
              className="h-10 sm:h-12 w-auto shrink-0"
            />
          </div>

          {searchOpen && (
            <div className="relative max-w-lg">
              <Search
                className="h-4 w-4 text-slate-400 absolute left-3.5 top-3"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search category or biller (e.g. Electricity, Jio, MSEDCL, FASTag)"
                className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E40000]"
              />
            </div>
          )}
        </div>
      </div>

      {/* Matching Billers when searching */}
      {q && (
        <section className="surface-card rounded-[20px] p-5 bg-white space-y-3">
          <h2 className="text-sm sm:text-base font-extrabold text-[#111318]">
            Matching Billers ({matchingBillers.length})
          </h2>
          {matchingBillers.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-500">
              No billers match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {matchingBillers.map((b) => (
                <Link
                  key={b.billerId}
                  to={`/recharge?category=${encodeURIComponent(b.billerCategory)}&billerId=${encodeURIComponent(b.billerId)}`}
                  className="rounded-xl border border-slate-200 hover:border-[#E40000] hover:bg-[#FEF2F2]/40 p-3 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <OperatorLogo
                      billerId={b.billerId}
                      name={b.billerAliasName || b.billerName}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {b.billerAliasName || b.billerName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {b.billerCategory}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#E40000] shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* All Categories Grid */}
      <section className="surface-card rounded-[20px] p-5 sm:p-6 bg-white space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#111318] tracking-tight">
              Categories ({filteredCategories.length})
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {billers.length} live billers available
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredCategories.map((cat) => {
            const count = billers.filter(
              (b) => b.billerCategory === cat.key
            ).length;
            const isCrimson =
              cat.key === "Mobile Prepaid" || cat.key === "Credit Card";
            return (
              <Link
                key={cat.key}
                to={`/recharge?category=${encodeURIComponent(cat.key)}`}
                className="group rounded-2xl border border-slate-200 hover:border-[#E40000] bg-white hover:bg-[#FEF2F2]/30 p-4 flex flex-col items-center text-center gap-3 transition-all hover:shadow-sm"
              >
                <span
                  className={`h-14 w-14 rounded-full text-white flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${
                    isCrimson ? "ink-tile-crimson" : "ink-tile"
                  }`}
                >
                  <CategoryIcon
                    category={cat.key}
                    className="h-6 w-6 relative z-10"
                  />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#111318] group-hover:text-[#E40000] transition-colors">
                    {cat.label}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    {cat.shortDesc}
                  </p>
                  {count > 0 && (
                    <p className="text-[11px] font-semibold text-slate-400 pt-0.5">
                      {count} biller{count === 1 ? "" : "s"}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
