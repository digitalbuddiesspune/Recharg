import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Send, Search, Clock } from "lucide-react";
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

export default function ComplaintsPage({ meta, onRefreshMeta }) {
  const [searchParams] = useSearchParams();

  const dispositions = meta?.complaintDispositions || [];
  const coolingPeriods = meta?.cmsCoolingPeriods ? Object.entries(meta.cmsCoolingPeriods) : [];

  const [complaintType, setComplaintType] = useState("Transaction");
  const [participationType, setParticipationType] = useState("BILLER");
  const [txnRefId, setTxnRefId] = useState(searchParams.get("txnRefId") || "");
  const [billerId, setBillerId] = useState("HPCL00000NAT01");
  const [agentId, setAgentId] = useState(meta?.config?.agentId || "CC01CC01513515340681");
  const [servReason, setServReason] = useState("");
  const [disposition, setDisposition] = useState(
    dispositions[0]?.name || "Transaction Successful, Amount Debited but services not received"
  );
  const [complaintDesc, setComplaintDesc] = useState("Complaint initiated through BBPS API");

  const [trackId, setTrackId] = useState("");
  const [trackResult, setTrackResult] = useState(null);
  const [registerResult, setRegisterResult] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [banner, setBanner] = useState(null);
  const [loadingReg, setLoadingReg] = useState(false);
  const [loadingTrack, setLoadingTrack] = useState(false);

  async function loadComplaints() {
    const res = await bbpsApi.listComplaints();
    if (res.ok) setComplaints(res.data.complaints || []);
  }

  useEffect(() => {
    loadComplaints();
  }, []);

  async function handleRegister(e) {
    e.preventDefault();
    setLoadingReg(true);
    setBanner(null);

    const res = await bbpsApi.registerComplaint({
      complaintType,
      participationType: complaintType === "Service" ? participationType : "",
      agentId: complaintType === "Service" && participationType === "AGENT" ? agentId : "",
      billerId: complaintType === "Service" && participationType === "BILLER" ? billerId : "",
      txnRefId: txnRefId.trim(),
      servReason,
      complaintDisposition: disposition,
      complaintDesc,
    });
    setLoadingReg(false);
    setRegisterResult(res.data);

    if (!res.ok || res.data.responseCode !== "000") {
      const msg = res.data.errorInfo?.map((er) => er.errorMessage).join(" | ") || res.data.error;
      setBanner({ type: "error", title: "Complaint Registration Failed", message: msg });
      return;
    }

    setTrackId(res.data.complaintId);
    setBanner({
      type: "success",
      title: `Complaint Registered — ${res.data.complaintId}`,
      message: `Assigned to ${res.data.complaintAssigned} • API Version: ver=2.0`,
    });
    await loadComplaints();
    onRefreshMeta?.();
  }

  async function handleTrack(e, overrideId) {
    if (e) e.preventDefault();
    const id = (overrideId || trackId).trim();
    if (!id) return;
    setLoadingTrack(true);
    setBanner(null);
    const res = await bbpsApi.trackComplaint({ complaintId: id });
    setLoadingTrack(false);
    setTrackResult(res.data);

    if (!res.ok || res.data.complaintResponseCode !== "000") {
      const msg = res.data.errorInfo?.[0]?.errorMessage || "Complaint not found.";
      setBanner({ type: "error", title: "Track Failed", message: msg });
    } else {
      setBanner({
        type: "success",
        title: `Complaint ${res.data.complaintId}: ${res.data.complaintStatus}`,
        message: `Assigned: ${res.data.complaintAssigned} • Remarks: ${res.data.complaintRemarks}`,
      });
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Complaint Registration & Tracking API"
        subtitle="NPCI CMS API (ver=2.0). Supports Transaction & Service complaints, official D11–D32 dispositions, and category cooling periods."
        pageRef="Pages 51–57"
      />

      {banner && <AlertBanner {...banner} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Register Complaint */}
        <div className="lg:col-span-7 space-y-4">
          <Card
            title="Register Complaint (ver=2.0)"
            subtitle="POST /billpay/extComplaints/register/json"
          >
            <form onSubmit={handleRegister} className="space-y-3">
              <fieldset className="space-y-1.5">
                <legend className={LABEL_CLS}>Complaint Type</legend>
                <div className="flex gap-4">
                  {["Transaction", "Service"].map((t) => (
                    <label key={t} className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="complaintType"
                        value={t}
                        checked={complaintType === t}
                        onChange={(e) => setComplaintType(e.target.value)}
                        className="accent-indigo-600"
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>

              {complaintType === "Transaction" ? (
                <div>
                  <label htmlFor="cmp-txn" className={LABEL_CLS}>
                    Transaction Ref ID * <span className="text-slate-400 font-normal">(12 or 20 chars)</span>
                  </label>
                  <input
                    id="cmp-txn"
                    value={txnRefId}
                    onChange={(e) => setTxnRefId(e.target.value)}
                    placeholder="e.g. CC015135BAAA92192259"
                    autoCorrect="off"
                    spellCheck={false}
                    className={`${INPUT_CLS} font-mono`}
                    required
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="part-type" className={LABEL_CLS}>Participation Type *</label>
                    <select
                      id="part-type"
                      value={participationType}
                      onChange={(e) => setParticipationType(e.target.value)}
                      className={INPUT_CLS}
                    >
                      <option value="BILLER">BILLER</option>
                      <option value="AGENT">AGENT</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="part-id" className={LABEL_CLS}>
                      {participationType === "BILLER" ? "Biller ID (14 chars) *" : "Agent ID (20 chars) *"}
                    </label>
                    <input
                      id="part-id"
                      value={participationType === "BILLER" ? billerId : agentId}
                      onChange={(e) =>
                        participationType === "BILLER" ? setBillerId(e.target.value) : setAgentId(e.target.value)
                      }
                      className={`${INPUT_CLS} font-mono`}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="serv-reason" className={LABEL_CLS}>Service Reason *</label>
                    <input
                      id="serv-reason"
                      value={servReason}
                      onChange={(e) => setServReason(e.target.value)}
                      placeholder="Describe service issue reason"
                      className={INPUT_CLS}
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="cmp-disp" className={LABEL_CLS}>
                  Complaint Disposition * <span className="text-slate-400 font-normal">(Page 57 — Disposition Name sent in request)</span>
                </label>
                <select
                  id="cmp-disp"
                  value={disposition}
                  onChange={(e) => setDisposition(e.target.value)}
                  className={INPUT_CLS}
                  required
                >
                  {dispositions.map((d) => (
                    <option key={d.code} value={d.name}>
                      [{d.code}] {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cmp-desc" className={LABEL_CLS}>
                  Complaint Description * <span className="text-slate-400 font-normal">(max 255 chars)</span>
                </label>
                <textarea
                  id="cmp-desc"
                  rows={2}
                  maxLength={255}
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  className={INPUT_CLS}
                  required
                />
              </div>

              <button type="submit" disabled={loadingReg} className={BTN_PRIMARY}>
                <Send className="h-3.5 w-3.5" />
                {loadingReg ? "Registering..." : "Register Complaint (ver=2.0)"}
              </button>
            </form>
          </Card>

          {/* Registered Complaints List */}
          <Card title={`Registered Complaints (${complaints.length})`}>
            {complaints.length === 0 ? (
              <p className="text-xs text-slate-500">No complaints registered yet.</p>
            ) : (
              <div tabIndex={0} role="region" aria-label="Registered Complaints" className="table-wrapper">
                <table className="text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="px-2.5 py-2 font-semibold">Complaint ID</th>
                      <th className="px-2.5 py-2 font-semibold">Txn Ref ID</th>
                      <th className="px-2.5 py-2 font-semibold">Status</th>
                      <th className="px-2.5 py-2 font-semibold">Assigned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {complaints.map((c) => (
                      <tr key={c.complaintId} className="hover:bg-slate-50">
                        <td className="px-2.5 py-2">
                          <button
                            type="button"
                            onClick={() => {
                              setTrackId(c.complaintId);
                              handleTrack(null, c.complaintId);
                            }}
                            className="font-mono font-medium text-indigo-700 hover:underline"
                          >
                            {c.complaintId}
                          </button>
                        </td>
                        <td className="px-2.5 py-2 font-mono text-slate-600">{c.txnRefId || "—"}</td>
                        <td className="px-2.5 py-2">
                          <Badge tone="indigo">{c.complaintStatus}</Badge>
                        </td>
                        <td className="px-2.5 py-2 font-mono text-slate-600">{c.complaintAssigned}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right: Track Complaint + Cooling Periods */}
        <div className="lg:col-span-5 space-y-4">
          <Card
            title="Track Complaint (ver=2.0)"
            subtitle="POST /billpay/extComplaints/track/json"
          >
            <form onSubmit={handleTrack} className="flex gap-2 items-end">
              <div className="flex-1">
                <label htmlFor="track-cmp-id" className={LABEL_CLS}>Complaint ID *</label>
                <input
                  id="track-cmp-id"
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  placeholder="e.g. CC01FDB0334EB11"
                  className={`${INPUT_CLS} font-mono`}
                  required
                />
              </div>
              <button type="submit" disabled={loadingTrack} className={BTN_SECONDARY}>
                <Search className="h-3.5 w-3.5" />
                Track
              </button>
            </form>

            {trackResult?.complaintId && (
              <dl className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Complaint ID</dt>
                  <dd className="font-mono font-semibold text-slate-900">{trackResult.complaintId}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Status</dt>
                  <dd><Badge tone="indigo">{trackResult.complaintStatus}</Badge></dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Assigned BOU</dt>
                  <dd className="font-mono text-slate-800">{trackResult.complaintAssigned}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Remarks</dt>
                  <dd className="text-slate-700 text-right">{trackResult.complaintRemarks}</dd>
                </div>
              </dl>
            )}
          </Card>

          <Card
            title="CMS Cooling Period by Category"
            subtitle="Pages 56–57: 0 hrs for Fastag, DTH, Mobile Prepaid; 24 hrs for most other categories."
            right={<Clock className="h-4 w-4 text-slate-400" />}
          >
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 text-xs">
              {coolingPeriods.map(([cat, hrs]) => (
                <div key={cat} className="flex items-center justify-between py-1.5">
                  <span className="text-slate-700">{cat}</span>
                  <Badge tone={hrs === 0 ? "green" : "slate"}>{hrs} hrs</Badge>
                </div>
              ))}
            </div>
          </Card>

          <JsonPreview title="Last Complaint API Response" data={trackResult || registerResult} />
        </div>
      </div>
    </div>
  );
}
