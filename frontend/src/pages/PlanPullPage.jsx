import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Download, ArrowUpRight } from "lucide-react";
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

export default function PlanPullPage({ onRefreshMeta }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [billerInput, setBillerInput] = useState(
    searchParams.get("billerId") || "DISH00000NAT01, ZEE500000NAT01, BILAVAIRTEL001"
  );
  const [plans, setPlans] = useState([]);
  const [filterBiller, setFilterBiller] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null);
  const [lastRaw, setLastRaw] = useState(null);

  async function loadCachedPlans() {
    const res = await bbpsApi.listPlans();
    if (res.ok) setPlans(res.data.plans || []);
  }

  useEffect(() => {
    loadCachedPlans();
  }, []);

  async function handlePull(e) {
    e.preventDefault();
    setLoading(true);
    setBanner(null);

    const ids = billerInput
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await bbpsApi.pullPlans({ billerIds: ids });
    setLoading(false);
    setLastRaw(res.data);

    if (!res.ok || res.data.responseCode !== "000") {
      const msg = res.data.errorInfo?.[0]?.errorMessage || "No plans found.";
      setBanner({ type: "error", title: `Plan Pull (${res.data.responseCode || "ERR"})`, message: msg });
      return;
    }

    setBanner({
      type: "success",
      title: `Pulled ${res.data.planDetails?.length || 0} plan(s) from Plan MDM`,
      message: `Request ID: ${res.data.meta?.requestId}`,
    });
    await loadCachedPlans();
    onRefreshMeta?.();
  }

  const billerOptions = ["ALL", ...Array.from(new Set(plans.map((p) => p.billerId)))];
  const filtered = plans.filter((p) => {
    const matchBiller = filterBiller === "ALL" || p.billerId === filterBiller;
    const matchStatus = filterStatus === "ALL" || p.status === filterStatus;
    return matchBiller && matchStatus;
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Plan Pull API (MDM)"
        subtitle="Pull new or updated recharge/subscription plans for one or multiple 14-character Biller IDs."
        pageRef="Pages 63–70"
      />

      {banner && <AlertBanner {...banner} />}

      <Card
        title="Pull Plans from BillAvenue Plan MDM"
        subtitle="POST /billpay/extPlanMDM/planMdmRequest/json — Supports multiple Biller IDs separated by commas."
      >
        <form onSubmit={handlePull} className="flex flex-col sm:flex-row gap-2 items-end">
          <div className="flex-1 w-full">
            <label htmlFor="plan-billers" className={LABEL_CLS}>Biller ID(s) *</label>
            <input
              id="plan-billers"
              value={billerInput}
              onChange={(e) => setBillerInput(e.target.value)}
              placeholder="DISH00000NAT01, ZEE500000NAT01, BILAVAIRTEL001"
              autoCorrect="off"
              spellCheck={false}
              className={`${INPUT_CLS} font-mono`}
              required
            />
          </div>
          <button type="submit" disabled={loading} className={BTN_PRIMARY}>
            <Download className="h-3.5 w-3.5" />
            {loading ? "Pulling..." : "Pull Plans"}
          </button>
        </form>
      </Card>

      <Card
        title={`Available Plans (${filtered.length})`}
        right={
          <div className="flex items-center gap-2">
            <select
              value={filterBiller}
              onChange={(e) => setFilterBiller(e.target.value)}
              aria-label="Filter by biller"
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
            >
              {billerOptions.map((b) => (
                <option key={b} value={b}>
                  {b === "ALL" ? "All Billers" : b}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              aria-label="Filter by status"
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="DEACTIVATED">DEACTIVATED</option>
            </select>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((pl) => (
            <div
              key={`${pl.billerId}-${pl.planId}`}
              className="rounded-lg border border-slate-200 bg-slate-50/40 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono text-slate-500">
                      {pl.billerId} • ID #{pl.planId}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {pl.categoryType} — {pl.categorySubType}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-semibold text-indigo-700 tabular-nums">
                      ₹{pl.amountInRupees}
                    </p>
                    <Badge tone={pl.status === "ACTIVE" ? "green" : "red"}>{pl.status}</Badge>
                  </div>
                </div>

                <p className="text-xs text-slate-600">{pl.planDesc}</p>

                {pl.planAddnlInfo?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {pl.planAddnlInfo.map((tag) => (
                      <Badge key={tag.paramName} tone="slate">
                        {tag.paramName}: {tag.paramValue}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">
                  {pl.effectiveFrom} → {pl.effectiveTo}
                </span>
                <button
                  type="button"
                  disabled={pl.status !== "ACTIVE"}
                  onClick={() =>
                    navigate(`/bill-fetch-pay?billerId=${pl.billerId}&amount=${pl.amountInRupees}`)
                  }
                  className={BTN_SECONDARY}
                >
                  Use Plan
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <JsonPreview title="Last Plan Pull Raw Response" data={lastRaw} />
    </div>
  );
}
