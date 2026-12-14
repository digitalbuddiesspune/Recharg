import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ShieldCheck, ArrowRight } from "lucide-react";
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

export default function BillerValidationPage({ meta }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [billers, setBillers] = useState([]);
  const [billerId, setBillerId] = useState(searchParams.get("billerId") || "");
  const [paramValues, setParamValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    bbpsApi.listBillers().then((res) => {
      if (res.ok) {
        const list = res.data.billers || [];
        setBillers(list);
        if (!billerId) {
          const valBiller = list.find((b) => b.billerSupportBillValidation !== "NOT_SUPPORTED") || list[0];
          if (valBiller) setBillerId(valBiller.billerId);
        }
      }
    });
  }, []);

  const selectedBiller = useMemo(
    () => billers.find((b) => b.billerId === billerId) || null,
    [billers, billerId]
  );

  useEffect(() => {
    if (!selectedBiller) return;
    const defaults = {};
    (selectedBiller.billerInputParams || []).forEach((p) => {
      if (p.paramName.toLowerCase().includes("vehicle")) defaults[p.paramName] = "MH12AB1234";
      else if (p.paramName.toLowerCase().includes("mobile")) defaults[p.paramName] = "9892506507";
      else if (p.values) defaults[p.paramName] = p.values.split(",")[0];
      else defaults[p.paramName] = "1".repeat(Math.max(p.minLength || 8, 8));
    });
    setParamValues(defaults);
    setResult(null);
    setBanner(null);
  }, [selectedBiller?.billerId]);

  async function handleValidate(e) {
    e.preventDefault();
    if (!selectedBiller) return;
    setLoading(true);
    setBanner(null);

    const inputParams = (selectedBiller.billerInputParams || []).map((p) => ({
      paramName: p.paramName,
      paramValue: paramValues[p.paramName] || "",
    }));

    const res = await bbpsApi.validateBiller({
      billerId: selectedBiller.billerId,
      inputParams,
    });
    setLoading(false);
    setResult(res.data);

    if (!res.ok || res.data.responseCode !== "000") {
      setBanner({
        type: "error",
        title: `Validation Failed (${res.data.complianceCode || res.data.responseCode})`,
        message: res.data.complianceReason || "Invalid customer parameters.",
      });
    } else {
      setBanner({
        type: "success",
        title: `Customer Account Validated — Approval Ref: ${res.data.approvalRefNo}`,
        message: "Account verified with BOU. You may proceed to payment.",
      });
    }
  }

  const errorCodes = meta?.validationErrorCodes || [];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Biller Validation API"
        subtitle="Validate customer parameters for payment-only billers (MANDATORY / OPTIONAL) before payment to prevent reversals. Tip: type 'INVALID' in any field to simulate BVR001."
        pageRef="Pages 58–62"
      />

      {banner && <AlertBanner {...banner} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 space-y-4">
          <Card
            title="Validate Customer Account"
            subtitle="POST /billpay/extBillValCntrl/billValidationRequest/json"
          >
            <form onSubmit={handleValidate} className="space-y-3.5">
              <div>
                <label htmlFor="val-biller" className={LABEL_CLS}>Select Biller *</label>
                <select
                  id="val-biller"
                  value={billerId}
                  onChange={(e) => setBillerId(e.target.value)}
                  className={INPUT_CLS}
                >
                  {billers.map((b) => (
                    <option key={b.billerId} value={b.billerId}>
                      {b.billerName} [{b.billerSupportBillValidation}] — {b.billerId}
                    </option>
                  ))}
                </select>
              </div>

              {selectedBiller && (
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <Badge tone={selectedBiller.billerSupportBillValidation === "MANDATORY" ? "amber" : "slate"}>
                    Validation: {selectedBiller.billerSupportBillValidation}
                  </Badge>
                  <Badge tone="slate">Fetch: {selectedBiller.billerFetchRequiremet}</Badge>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(selectedBiller?.billerInputParams || []).map((p) => (
                  <div key={p.paramName}>
                    <label htmlFor={`v-${p.paramName}`} className={LABEL_CLS}>
                      {p.paramName} *
                    </label>
                    <input
                      id={`v-${p.paramName}`}
                      value={paramValues[p.paramName] || ""}
                      onChange={(e) => setParamValues((prev) => ({ ...prev, [p.paramName]: e.target.value }))}
                      className={`${INPUT_CLS} font-mono`}
                      required
                    />
                    <p className="mt-0.5 text-xs text-slate-400">
                      {p.dataType} • {p.minLength}–{p.maxLength} chars
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button type="submit" disabled={loading} className={BTN_PRIMARY}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {loading ? "Validating..." : "Validate Account"}
                </button>
                {result?.responseCode === "000" && (
                  <button
                    type="button"
                    onClick={() => navigate(`/bill-fetch-pay?billerId=${selectedBiller.billerId}`)}
                    className={BTN_SECONDARY}
                  >
                    Proceed to Pay
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </form>
          </Card>

          {result?.billerPlanResponseParam?.billerPlanInfo?.length > 0 && (
            <Card title="Recommended / Curated Plans Returned by Validation">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {result.billerPlanResponseParam.billerPlanInfo.map((item, idx) => {
                  const map = Object.fromEntries((item.planInfo || []).map((kv) => [kv.infoName, kv.infoValue]));
                  return (
                    <div key={idx} className="rounded-md border border-slate-200 p-3 bg-slate-50/50 space-y-1">
                      <div className="flex items-center justify-between">
                        <Badge tone="indigo">{item.planType}</Badge>
                        <span className="text-sm font-semibold text-slate-900 tabular-nums">
                          ₹{map.Plan_Amount_In_Rupees}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-800">{map.Plan_Name}</p>
                      <p className="text-xs font-mono text-slate-500">Plan ID: {map.Plan_Id}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          <JsonPreview title="Validation API Raw Response" data={result} />
        </div>

        {/* Compliance & Error Code Reference (Page 61) */}
        <div className="lg:col-span-5">
          <Card title="NPCI & BillAvenue Validation Error Codes" subtitle="Page 61 reference (BVR = NPCI, VE = BillAvenue)">
            <div tabIndex={0} role="region" aria-label="Validation Error Codes" className="table-wrapper max-h-[460px]">
              <table className="text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-2.5 py-1.5 font-semibold">Code</th>
                    <th className="px-2.5 py-1.5 font-semibold">Source</th>
                    <th className="px-2.5 py-1.5 font-semibold">Compliance Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {errorCodes.map((ec) => (
                    <tr key={ec.code}>
                      <td className="px-2.5 py-1.5 font-mono font-semibold text-slate-900">{ec.code}</td>
                      <td className="px-2.5 py-1.5">
                        <Badge tone={ec.source === "NPCI" ? "red" : "amber"}>{ec.source}</Badge>
                      </td>
                      <td className="px-2.5 py-1.5 text-slate-600">{ec.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
