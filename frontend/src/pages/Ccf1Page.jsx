import { useEffect, useState } from "react";
import { Calculator } from "lucide-react";
import { bbpsApi } from "../lib/api";
import {
  PageHeader,
  Card,
  Badge,
  INPUT_CLS,
  LABEL_CLS,
  BTN_PRIMARY,
  BTN_SECONDARY,
} from "../components/UiPrimitives";

const PRESETS = [
  { label: "Spec Example (₹100, 1.2% + 100p)", amountPaise: 10000, flatFee: 100, percentFee: 1.2 },
  { label: "National Pension System (₹1,000)", amountPaise: 100000, flatFee: 100, percentFee: 1.2 },
  { label: "NCMC Recharge (₹500)", amountPaise: 50000, flatFee: 50, percentFee: 1.0 },
  { label: "Prepaid Meter (₹750)", amountPaise: 75000, flatFee: 100, percentFee: 1.5 },
];

export default function Ccf1Page() {
  const [amountInPaise, setAmountInPaise] = useState("10000");
  const [flatFee, setFlatFee] = useState("100");
  const [percentFee, setPercentFee] = useState("1.2");
  const [gstRate, setGstRate] = useState("18");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function compute(a = amountInPaise, f = flatFee, p = percentFee, g = gstRate) {
    setLoading(true);
    const res = await bbpsApi.calculateCCF1({
      amountInPaise: Number(a),
      flatFee: Number(f),
      percentFee: Number(p),
      gstRate: Number(g),
    });
    setLoading(false);
    if (res.ok) setResult(res.data);
  }

  useEffect(() => {
    compute();
  }, []);

  function applyPreset(preset) {
    setAmountInPaise(String(preset.amountPaise));
    setFlatFee(String(preset.flatFee));
    setPercentFee(String(preset.percentFee));
    compute(preset.amountPaise, preset.flatFee, preset.percentFee, gstRate);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="CCF1 Tag Implementation & Calculator"
        subtitle="NBBL Customer Convenience Fee (CCF1 + 18% GST rounded to Floor) — Mandatory for NCMC Recharge, Prepaid Meter, and National Pension System."
        pageRef="Pages 71–75"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 space-y-4">
          <Card title="CCF1 Input Parameters" subtitle="Values match Biller MDM <interchangeFeeCCF1> fields.">
            <div className="flex flex-wrap gap-1.5 mb-3">
              {PRESETS.map((pr) => (
                <button
                  key={pr.label}
                  type="button"
                  onClick={() => applyPreset(pr)}
                  className={BTN_SECONDARY}
                >
                  {pr.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                compute();
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ccf-amt" className={LABEL_CLS}>
                    Payment Amount (paise) *
                  </label>
                  <input
                    id="ccf-amt"
                    type="text"
                    inputMode="numeric"
                    value={amountInPaise}
                    onChange={(e) => setAmountInPaise(e.target.value)}
                    className={`${INPUT_CLS} font-mono`}
                    required
                  />
                  <p className="mt-0.5 text-xs text-slate-400">
                    = ₹{(Number(amountInPaise || 0) / 100).toFixed(2)}
                  </p>
                </div>

                <div>
                  <label htmlFor="ccf-flat" className={LABEL_CLS}>Flat Fee (paise)</label>
                  <input
                    id="ccf-flat"
                    type="text"
                    inputMode="decimal"
                    value={flatFee}
                    onChange={(e) => setFlatFee(e.target.value)}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>

                <div>
                  <label htmlFor="ccf-pct" className={LABEL_CLS}>Percent Fee (%)</label>
                  <input
                    id="ccf-pct"
                    type="text"
                    inputMode="decimal"
                    value={percentFee}
                    onChange={(e) => setPercentFee(e.target.value)}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>

                <div>
                  <label htmlFor="ccf-gst" className={LABEL_CLS}>GST Rate (%)</label>
                  <input
                    id="ccf-gst"
                    type="text"
                    inputMode="decimal"
                    value={gstRate}
                    onChange={(e) => setGstRate(e.target.value)}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className={BTN_PRIMARY}>
                <Calculator className="h-3.5 w-3.5" />
                Calculate CCF1
              </button>
            </form>
          </Card>

          <Card title="Mandatory Categories (Page 71)">
            <div className="flex flex-wrap gap-2">
              {["NCMC Recharge", "Prepaid Meter", "National Pension System"].map((c) => (
                <Badge key={c} tone="amber">{c}</Badge>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-slate-600">
              <strong>Formula (Page 72):</strong>{" "}
              <code className="font-mono text-slate-800">
                CCF1 = floor(((amount × percentFee / 100) + flatFee) × (1 + GST / 100))
              </code>
            </p>
          </Card>
        </div>

        <div className="lg:col-span-6 space-y-4">
          {result && (
            <>
              <Card title="Step-by-Step Breakdown" right={<Badge tone="indigo">Floor Rounded</Badge>}>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">1. Payment Amount</dt>
                    <dd className="font-mono text-slate-900">
                      {result.amountInPaise} paise (₹{result.amountInRupees})
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">2. Percent Component ({result.percentFee}%)</dt>
                    <dd className="font-mono text-slate-900">{result.percentComponentPaise} paise</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">3. + Flat Fee</dt>
                    <dd className="font-mono text-slate-900">{result.flatFeePaise} paise</dd>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-slate-100">
                    <dt className="font-medium text-slate-700">4. Base CCF1</dt>
                    <dd className="font-mono font-semibold text-slate-900">{result.baseCCF1Paise} paise</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">5. GST on CCF1 ({result.gstRate}%)</dt>
                    <dd className="font-mono text-slate-900">{result.gstAmountPaise} paise</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">6. Raw Total (CCF1 + GST)</dt>
                    <dd className="font-mono text-slate-700">{result.rawTotalPaise} paise</dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                    <dt className="font-semibold text-indigo-800">Final &lt;CCF1&gt; Tag (Floor)</dt>
                    <dd className="font-mono font-semibold text-indigo-700">
                      {result.finalCCF1Paise} paise (₹{result.finalCCF1Rupees})
                    </dd>
                  </div>
                  <div className="flex justify-between pt-1 text-xs">
                    <dt className="font-medium text-slate-600">Total Customer Payable</dt>
                    <dd className="font-mono font-semibold text-slate-900">
                      {result.totalPayablePaise} paise (₹{result.totalPayableRupees})
                    </dd>
                  </div>
                </dl>
              </Card>

              <Card title="Generated amountInfo JSON Block (Page 74)">
                <pre className="rounded-md bg-slate-900 text-emerald-300 p-3 text-xs font-mono overflow-x-auto">
                  {JSON.stringify({ amountInfo: result.amountInfoSnippet }, null, 2)}
                </pre>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
