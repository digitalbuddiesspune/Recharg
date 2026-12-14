import { useEffect, useState } from "react";
import { BellRing, Send, RefreshCw, Lock } from "lucide-react";
import { bbpsApi, formatRupeesFromPaise } from "../lib/api";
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

export default function PushNotificationsPage({ onRefreshMeta }) {
  const [notifications, setNotifications] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedNotif, setSelectedNotif] = useState(null);

  const [simType, setSimType] = useState("REFUND");
  const [txnRefId, setTxnRefId] = useState("");
  const [respAmount, setRespAmount] = useState("20000");
  const [customerName, setCustomerName] = useState("Ramesh Agrawal");
  const [useEncryption, setUseEncryption] = useState(true);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null);

  async function loadAll() {
    const [nRes, tRes] = await Promise.all([
      bbpsApi.listPushNotifications(),
      bbpsApi.listTransactions(20),
    ]);
    if (nRes.ok) {
      setNotifications(nRes.data.notifications || []);
      if (!selectedNotif && nRes.data.notifications?.length) {
        setSelectedNotif(nRes.data.notifications[0]);
      }
    }
    if (tRes.ok) {
      const txns = tRes.data.transactions || [];
      setTransactions(txns);
      if (!txnRefId && txns.length) {
        setTxnRefId(txns[0].txnRefId);
        setRespAmount(String(txns[0].amountInfo?.amount || 20000));
      }
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSimulate(e) {
    e.preventDefault();
    setLoading(true);
    setBanner(null);

    const res = await bbpsApi.simulatePushNotification({
      type: simType,
      txnRefId: txnRefId.trim() || undefined,
      respAmount,
      customerName,
      useEncryption,
    });
    setLoading(false);

    if (!res.ok || !res.data.acknowledged) {
      setBanner({ type: "error", title: "Webhook Error", message: res.data.error || "Failed to process push notification." });
      return;
    }

    setBanner({
      type: "success",
      title: `Push Notification Received (${res.data.eventType})`,
      message: `${res.data.wasEncrypted ? "AES-128-CBC decrypted cleanly." : "Plain JSON received."} ${
        res.data.transactionUpdated
          ? "Matching Transaction status updated in MongoDB (and Deposit Ledger credited if Refund)."
          : "Logged to PushNotification collection."
      }`,
    });
    await loadAll();
    onRefreshMeta?.();
  }

  const webhookUrl = `${window.location.origin.replace(":5173", ":5050")}/api/bbps/push-notification`;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Push Notification API (Webhook)"
        subtitle="Receives BillAvenue POST callbacks for AWAITED payment resolution (000/001) and Refund pushes (responseCode: 300), decrypting enc_request with AES-128-CBC."
        pageRef="Pages 79–80"
        actions={
          <button type="button" onClick={loadAll} className={BTN_SECONDARY}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Log
          </button>
        }
      />

      {banner && <AlertBanner {...banner} />}

      {/* Configured Callback URL */}
      <Card title="Webhook Endpoint to Share with BillAvenue" right={<Badge tone="green">POST Ready</Badge>}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <code className="font-mono text-indigo-700 break-all">{webhookUrl}</code>
          <span className="inline-flex items-center gap-1 text-slate-500 shrink-0">
            <Lock className="h-3 w-3 text-emerald-600" />
            Accepts <code className="font-mono">enc_request</code> (AES-128-CBC) or JSON
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Simulator */}
        <div className="lg:col-span-5 space-y-4">
          <Card
            title="Test Push Notification Webhook"
            subtitle="Encrypts payload with your working key and sends it through the live receiver."
          >
            <form onSubmit={handleSimulate} className="space-y-3">
              <fieldset className="space-y-1.5">
                <legend className={LABEL_CLS}>Push Event Type</legend>
                <div className="flex flex-wrap gap-3">
                  {[
                    { id: "REFUND", label: "Refund Push (300)" },
                    { id: "SUCCESS", label: "Awaited → SUCCESS (000)" },
                    { id: "FAILURE", label: "Awaited → FAILURE (001)" },
                  ].map((opt) => (
                    <label key={opt.id} className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="simType"
                        value={opt.id}
                        checked={simType === opt.id}
                        onChange={(e) => setSimType(e.target.value)}
                        className="accent-indigo-600"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="push-txn" className={LABEL_CLS}>Target Transaction Ref ID</label>
                <input
                  id="push-txn"
                  list="recent-txns"
                  value={txnRefId}
                  onChange={(e) => setTxnRefId(e.target.value)}
                  placeholder="Pick a recent txnRefId or leave blank to generate"
                  className={`${INPUT_CLS} font-mono`}
                />
                <datalist id="recent-txns">
                  {transactions.map((t) => (
                    <option key={t.txnRefId} value={t.txnRefId}>
                      {t.billerName} — {t.txnStatus}
                    </option>
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="push-amt" className={LABEL_CLS}>RespAmount (paise)</label>
                  <input
                    id="push-amt"
                    type="text"
                    inputMode="numeric"
                    value={respAmount}
                    onChange={(e) => setRespAmount(e.target.value)}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
                <div>
                  <label htmlFor="push-cust" className={LABEL_CLS}>Customer Name</label>
                  <input
                    id="push-cust"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useEncryption}
                  onChange={(e) => setUseEncryption(e.target.checked)}
                  className="accent-indigo-600"
                />
                Wrap in AES-128-CBC encrypted <code className="font-mono">enc_request</code>
              </label>

              <button type="submit" disabled={loading} className={`${BTN_PRIMARY} w-full`}>
                <Send className="h-3.5 w-3.5" />
                {loading ? "Sending Push..." : "Simulate BillAvenue Push Callback"}
              </button>
            </form>
          </Card>
        </div>

        {/* Received Callbacks Table */}
        <div className="lg:col-span-7 space-y-4">
          <Card
            title={`Received Push Notifications (${notifications.length})`}
            right={<BellRing className="h-4 w-4 text-slate-400" />}
          >
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500">
                No push callbacks received yet. Use the simulator on the left to test encrypted Refund or Awaited status updates.
              </p>
            ) : (
              <div tabIndex={0} role="region" aria-label="Push Notifications Log" className="table-wrapper">
                <table className="text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="px-2.5 py-2 font-semibold">Event</th>
                      <th className="px-2.5 py-2 font-semibold">Code</th>
                      <th className="px-2.5 py-2 font-semibold">Txn Ref ID</th>
                      <th className="px-2.5 py-2 font-semibold">Amount</th>
                      <th className="px-2.5 py-2 font-semibold">Crypto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {notifications.map((n) => (
                      <tr
                        key={n._id}
                        onClick={() => setSelectedNotif(n)}
                        className={`cursor-pointer hover:bg-slate-50 ${
                          selectedNotif?._id === n._id ? "bg-indigo-50/70" : ""
                        }`}
                      >
                        <td className="px-2.5 py-2">
                          <Badge tone={n.eventType === "REFUND" ? "indigo" : n.responseCode === "000" ? "green" : "red"}>
                            {n.eventType}
                          </Badge>
                        </td>
                        <td className="px-2.5 py-2 font-mono">{n.responseCode}</td>
                        <td className="px-2.5 py-2 font-mono text-slate-800">{n.txnRefId || "—"}</td>
                        <td className="px-2.5 py-2 tabular-nums font-medium">
                          {formatRupeesFromPaise(n.respAmount)}
                        </td>
                        <td className="px-2.5 py-2">
                          <Badge tone={n.wasEncrypted ? "green" : "slate"}>
                            {n.wasEncrypted ? "AES-128" : "Plain"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <JsonPreview
            title={selectedNotif ? `Decrypted Payload (${selectedNotif.txnRefId})` : "Decrypted Payload"}
            data={selectedNotif?.rawPayload}
            defaultOpen={Boolean(selectedNotif)}
          />
        </div>
      </div>
    </div>
  );
}
