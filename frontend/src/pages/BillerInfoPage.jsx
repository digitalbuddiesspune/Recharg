import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, Search, ArrowUpRight, ShieldCheck, Layers } from "lucide-react";
import { bbpsApi } from "../lib/api";
import {
  PageHeader,
  Card,
  Badge,
  AlertBanner,
  JsonPreview,
  INPUT_CLS,
  LABEL_CLS,
  BTN_PRIMARY,
  BTN_SECONDARY,
} from "../components/UiPrimitives";

export default function BillerInfoPage({ onRefreshMeta }) {
  const navigate = useNavigate();
  const [billers, setBillers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [customIds, setCustomIds] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [lastRaw, setLastRaw] = useState(null);

  async function loadBillers() {
    const res = await bbpsApi.listBillers();
    if (res.ok) {
      setBillers(res.data.billers || []);
      if (!selected && res.data.billers?.length) {
        setSelected(res.data.billers[0]);
      }
    }
  }

  useEffect(() => {
    loadBillers();
  }, []);

  const categories = ["ALL", ...Array.from(new Set(billers.map((b) => b.billerCategory)))];
  const filtered = billers.filter((b) => {
    const matchCat = category === "ALL" || b.billerCategory === category;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      b.billerName.toLowerCase().includes(q) ||
      b.billerId.toLowerCase().includes(q) ||
      (b.billerAliasName || "").toLowerCase().includes(q) ||
      b.billerCategory.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  async function handleSync(e, syncAll = false) {
    if (e) e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    const ids = syncAll
      ? []
      : customIds
          .split(/[\s,]+/)
          .map((s) => s.trim())
          .filter(Boolean);

    const res = await bbpsApi.fetchBillerInfo({ billerIds: ids, syncAll });
    setLastRaw(res.data);
    setLoading(false);

    if (!res.ok || res.data.responseCode !== "000") {
      const msg = res.data.errorInfo?.[0]?.errorMessage || res.data.error || "Failed to fetch biller info.";
      setStatusMsg({ type: "error", title: "MDM Sync Failed", message: msg });
      return;
    }

    setStatusMsg({
      type: "success",
      title: `Synced ${res.data.biller?.length || 0} biller(s) from MDM`,
      message: `Request ID: ${res.data.meta?.requestId} • Daily MDM calls: ${res.data.meta?.mdmCallsToday}/${res.data.meta?.mdmDailyLimit}`,
    });
    await loadBillers();
    onRefreshMeta?.();
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Biller Info API (MDM)"
        subtitle="Fetch registered BBPS billers, input parameter schemas, channel/mode limits, and CCF1 configs. Limit: 15 MDM calls / 24h."
        pageRef="Page 11"
        actions={
          <button type="button" onClick={() => handleSync(null, true)} disabled={loading} className={BTN_PRIMARY}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Sync Full MDM Catalog
          </button>
        }
      />

      {statusMsg && <AlertBanner {...statusMsg} />}

      {/* Fetch Specific 14-char Biller IDs */}
      <Card
        title="Query Specific Biller ID(s)"
        subtitle="POST /billpay/extMdmCntrl/mdmRequestNew/json — Enter one or more 14-character alphanumeric Biller IDs (comma or space separated)."
      >
        <form onSubmit={(e) => handleSync(e, false)} className="flex flex-col sm:flex-row gap-2 items-end">
          <div className="flex-1 w-full">
            <label htmlFor="biller-ids" className={LABEL_CLS}>
              Biller ID(s) <span className="text-slate-400 font-normal">(14 chars each, up to 2000)</span>
            </label>
            <input
              id="biller-ids"
              name="billerIds"
              type="text"
              value={customIds}
              onChange={(e) => setCustomIds(e.target.value)}
              placeholder="e.g. BILAVAIRTEL001, HPCL00000NAT01, NATI00027NATIS"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              className={`${INPUT_CLS} font-mono`}
            />
          </div>
          <button type="submit" disabled={loading || !customIds.trim()} className={BTN_SECONDARY}>
            Fetch Specific Biller(s)
          </button>
        </form>
      </Card>

      {/* Main Master-Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-3">
          <Card title={`Cached Billers (${filtered.length})`}>
            <search className="space-y-2 mb-3">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, ID, or category..."
                  aria-label="Search cached billers"
                  className={`${INPUT_CLS} pl-8`}
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className={INPUT_CLS}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "ALL" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </search>

            <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto -mx-4 px-4">
              {filtered.map((b) => {
                const isSelected = selected?.billerId === b.billerId;
                return (
                  <button
                    key={b.billerId}
                    type="button"
                    onClick={() => setSelected(b)}
                    className={`w-full text-left py-2.5 px-2.5 rounded-md my-0.5 transition-colors ${
                      isSelected ? "bg-indigo-50 ring-1 ring-indigo-200" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 truncate">{b.billerName}</span>
                      <Badge tone={b.billerStatus === "ACTIVE" ? "green" : "amber"}>{b.billerStatus}</Badge>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono">{b.billerId}</span>
                      <span>{b.billerCategory}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <Badge tone={b.billerFetchRequiremet === "MANDATORY" ? "indigo" : "slate"}>
                        Fetch: {b.billerFetchRequiremet}
                      </Badge>
                      {b.billerSupportBillValidation !== "NOT_SUPPORTED" && (
                        <Badge tone="amber">Val: {b.billerSupportBillValidation}</Badge>
                      )}
                      {b.interchangeFeeCCF1?.feeCode === "CCF1" && <Badge tone="red">CCF1 Mandatory</Badge>}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {selected ? (
            <Card
              title={selected.billerName}
              subtitle={`${selected.billerId} • ${selected.billerCategory} • Coverage: ${selected.billerCoverage}`}
              right={
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => navigate(`/bill-fetch-pay?billerId=${selected.billerId}`)}
                    className={BTN_PRIMARY}
                  >
                    Fetch / Pay
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  {selected.billerSupportBillValidation !== "NOT_SUPPORTED" && (
                    <button
                      type="button"
                      onClick={() => navigate(`/biller-validation?billerId=${selected.billerId}`)}
                      className={BTN_SECONDARY}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Validate
                    </button>
                  )}
                  {selected.planMdmRequirement !== "NOT_SUPPORTED" && (
                    <button
                      type="button"
                      onClick={() => navigate(`/plan-pull?billerId=${selected.billerId}`)}
                      className={BTN_SECONDARY}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Plans
                    </button>
                  )}
                </div>
              }
            >
              <div className="space-y-4">
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded bg-slate-50 p-2 border border-slate-100">
                    <dt className="text-slate-500">Fetch Requirement</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">{selected.billerFetchRequiremet}</dd>
                  </div>
                  <div className="rounded bg-slate-50 p-2 border border-slate-100">
                    <dt className="text-slate-500">Payment Exactness</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">{selected.billerPaymentExactness}</dd>
                  </div>
                  <div className="rounded bg-slate-50 p-2 border border-slate-100">
                    <dt className="text-slate-500">Bill Validation</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">{selected.billerSupportBillValidation}</dd>
                  </div>
                  <div className="rounded bg-slate-50 p-2 border border-slate-100">
                    <dt className="text-slate-500">Adhoc Payment</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">{selected.billerAdhoc ? "true" : "false"}</dd>
                  </div>
                  <div className="rounded bg-slate-50 p-2 border border-slate-100">
                    <dt className="text-slate-500">Plan MDM</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">{selected.planMdmRequirement}</dd>
                  </div>
                  <div className="rounded bg-slate-50 p-2 border border-slate-100">
                    <dt className="text-slate-500">Pending / Deemed</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">
                      {selected.supportPendingStatus} / {selected.supportDeemed}
                    </dd>
                  </div>
                </dl>

                {/* Customer Input Params */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-800 mb-1.5">Customer Input Parameters</h3>
                  <div tabIndex={0} role="region" aria-label="Biller Input Parameters" className="table-wrapper border border-slate-200 rounded-md">
                    <table className="text-xs text-left">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <th className="px-2.5 py-1.5 font-semibold">Param Name</th>
                          <th className="px-2.5 py-1.5 font-semibold">Type</th>
                          <th className="px-2.5 py-1.5 font-semibold">Length</th>
                          <th className="px-2.5 py-1.5 font-semibold">Required</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(selected.billerInputParams || []).map((p) => (
                          <tr key={p.paramName}>
                            <td className="px-2.5 py-1.5 font-medium text-slate-800">{p.paramName}</td>
                            <td className="px-2.5 py-1.5 font-mono text-slate-600">{p.dataType}</td>
                            <td className="px-2.5 py-1.5 tabular-nums text-slate-600">
                              {p.minLength}–{p.maxLength}
                            </td>
                            <td className="px-2.5 py-1.5">
                              <Badge tone={p.isOptional ? "slate" : "indigo"}>
                                {p.isOptional ? "Optional" : "Mandatory"}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* CCF1 Info if applicable */}
                {selected.interchangeFeeCCF1?.feeCode && (
                  <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs">
                    <p className="font-semibold text-amber-900">CCF1 Interchange Fee Active (NBBL Mandatory)</p>
                    <p className="mt-1 text-amber-800">
                      Direction: <span className="font-mono">{selected.interchangeFeeCCF1.feeDirection}</span> • Flat Fee:{" "}
                      <span className="font-mono">{selected.interchangeFeeCCF1.flatFee} paise</span> • Percent Fee:{" "}
                      <span className="font-mono">{selected.interchangeFeeCCF1.percentFee}%</span> (+ 18% GST, floor rounded)
                    </p>
                  </div>
                )}

                {/* Payment Modes & Channels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1.5">Supported Payment Modes</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {(selected.billerPaymentModes || []).map((m) => (
                        <Badge key={m.name} tone="slate">
                          {m.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1.5">Supported Channels</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {(selected.billerPaymentChannels || []).map((c) => (
                        <Badge key={c.name} tone="indigo">
                          {c.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <p className="text-xs text-slate-500">Select a biller from the list to inspect its MDM metadata.</p>
            </Card>
          )}

          <JsonPreview title="Last Biller Info MDM Response" data={lastRaw} />
        </div>
      </div>
    </div>
  );
}
