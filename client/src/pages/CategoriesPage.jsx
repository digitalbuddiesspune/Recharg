import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Search, X } from "lucide-react";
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
        <div className="p-5 sm:p-6 bg-white space-y-2.5">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111318] pt-1">
              All Bill Payment Categories
            </h1>
            <BharatConnectLogo
              variant="primary"
              className="h-10 sm:h-12 w-auto shrink-0"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-600">
              Choose a Bharat Connect category below to fetch and pay your bill.
            </p>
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

      {/* All Categories Grid (4-column circular tiles on mobile matching app) */}
      <section className="surface-card rounded-[20px] p-4 sm:p-6 bg-white space-y-5">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#E40000] to-[#111318]" />
          <h2 className="text-base sm:text-lg font-extrabold text-[#111318] tracking-tight">
            All Bharat Connect Categories ({filteredCategories.length})
          </h2>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-6 gap-x-1.5 gap-y-4 sm:gap-4">
          {filteredCategories.map((cat) => (
            <Link
              key={cat.key}
              to={`/recharge?category=${encodeURIComponent(cat.key)}`}
              className="group rounded-2xl p-1 sm:p-2.5 hover:bg-[#FEF2F2]/60 flex flex-col items-center text-center gap-1.5 sm:gap-2 transition-colors min-w-0"
            >
              <span className="h-12 w-12 sm:h-14 sm:w-14 rounded-full text-white flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 ink-tile">
                <CategoryIcon
                  category={cat.key}
                  className="h-5 w-5 sm:h-6 sm:w-6 relative z-10"
                />
              </span>
              <p className="text-[11px] sm:text-xs font-semibold text-[#111318] group-hover:text-[#E40000] leading-tight transition-colors break-words w-full">
                {cat.label}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
