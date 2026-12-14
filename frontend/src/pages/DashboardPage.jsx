import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, X, RefreshCw } from "lucide-react";
import { PageHeader, Card, Badge, BTN_SECONDARY } from "../components/UiPrimitives";
import { formatINR } from "../lib/api";

export default function DashboardPage({ meta, onRefreshMeta }) {
  const [flowTab, setFlowTab] = useState("B2C");
  const stats = meta?.stats || {};
  const channels = meta?.paymentChannels || [];
  const matrix = meta?.channelPaymentMatrix || [];
  const endpoints = meta?.endpoints ? Object.values(meta.endpoints) : [];
  const remitterGuide = meta?.remitterGuide ? Object.entries(meta.remitterGuide) : [];

  const cards = [
    { label: "Cached Billers (MDM)", value: stats.billerCount ?? 0, to: "/biller-info", note: `Quota: ${meta?.mdmQuota?.usedToday ?? 0}/${meta?.mdmQuota?.dailyLimit ?? 15} today` },
    { label: "Bill Transactions", value: stats.txnCount ?? 0, to: "/transaction-status", note: "Stored in MongoDB" },
    { label: "Active Complaints", value: stats.complaintCount ?? 0, to: "/complaints", note: "CMS API ver=2.0" },
    { label: "Cached Plans", value: stats.planCount ?? 0, to: "/plan-pull", note: "Plan Pull MDM" },
    { label: "Push Callbacks", value: stats.pushCount ?? 0, to: "/push-notifications", note: "Awaited & Refunds" },
    { label: "Agent Pool Balance", value: formatINR(stats.currentBalance ?? 0), to: "/deposit-enquiry", note: "Deposit Enquiry INR" },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="BBPS Integration Overview"
        subtitle="BillAvenue API v2.8.7 — All 10 API modules, AES-128-CBC encryption pipeline, and B2B/B2C payment rules."
        pageRef="Pages 6–10"
        actions={
          <button type="button" onClick={onRefreshMeta} className={BTN_SECONDARY}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh Stats
          </button>
        }
      />

      {/* KPI Strip — strictly small text */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="group rounded-lg border border-slate-200 bg-white p-3.5 hover:border-indigo-300 hover:shadow-xs transition-all"
          >
            <p className="text-xs font-medium text-slate-500">{c.label}</p>
            <p className="mt-1.5 text-base font-semibold text-slate-900 tabular-nums">{c.value}</p>
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
              <span className="truncate">{c.note}</span>
              <ArrowRight className="h-3 w-3 text-slate-300 group-hover:text-indigo-600 shrink-0" />
            </div>
          </Link>
        ))}
      </div>

      {/* B2B / B2C Payment Channel vs Payment Mode Matrix (Pages 9-10) */}
      <Card
        title="B2B & B2C Supported Payment Channels vs Payment Modes"
        subtitle="Pages 9–10 of v2.8.7. NEFT and IMPS are inactive per NPCI guidelines."
        right={
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="Payment flow type">
            {["B2C", "B2B"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFlowTab(tab)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  flowTab === tab ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "B2C" ? "6.0 B2C" : "5.0 B2B"}
              </button>
            ))}
          </div>
        }
      >
        <p className="mb-3 text-xs text-slate-600">
          {flowTab === "B2B"
            ? "B2B (Business-to-Business): FinTechs, Banks, NBFCs, and distributors aggregating bill payments for retail agents or corporate clients."
            : "B2C (Business-to-Customer): Regular customers paying their own bills directly through an AI mobile/web app or retail agent."}
        </p>

        <div tabIndex={0} role="region" aria-label="Payment Channels vs Modes Matrix" className="table-wrapper border border-slate-200 rounded-md">
          <table className="text-xs text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th scope="col" className="px-3 py-2 font-semibold bg-slate-50">Payment Mode</th>
                <th scope="col" className="px-2 py-2 font-semibold bg-slate-50">Status</th>
                {channels.map((ch) => (
                  <th key={ch} scope="col" className="px-2 py-2 font-semibold text-center bg-slate-50">
                    {ch}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matrix.map((row) => (
                <tr key={row.mode} className={row.active ? "hover:bg-slate-50/70" : "bg-rose-50/30 text-slate-400"}>
                  <th scope="row" className="px-3 py-2 font-medium text-slate-800 whitespace-nowrap">
                    {row.mode}
                  </th>
                  <td className="px-2 py-2 whitespace-nowrap">
                    {row.active ? <Badge tone="green">Active</Badge> : <Badge tone="red">Inactive</Badge>}
                  </td>
                  {channels.map((ch) => (
                    <td key={ch} className="px-2 py-2 text-center">
                      {row.channels[ch] ? (
                        <Check className="h-3.5 w-3.5 mx-auto text-emerald-600" aria-label="Supported" />
                      ) : (
                        <X className="h-3.5 w-3.5 mx-auto text-slate-300" aria-label="Not supported" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* All 10 BillAvenue API Endpoints Reference (Page 8) */}
        <Card title="BillAvenue API Directory" subtitle="All endpoints mapped to Express backend & AES-128-CBC client (Page 8)">
          <div tabIndex={0} role="region" aria-label="BillAvenue API Endpoints" className="table-wrapper">
            <table className="text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th scope="col" className="py-1.5 pr-2 font-semibold bg-white">API</th>
                  <th scope="col" className="py-1.5 px-2 font-semibold bg-white">Ver</th>
                  <th scope="col" className="py-1.5 pl-2 font-semibold bg-white">JSON Endpoint</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {endpoints.map((ep) => (
                  <tr key={ep.name}>
                    <td className="py-1.5 pr-2 font-medium text-slate-800 whitespace-nowrap">{ep.name}</td>
                    <td className="py-1.5 px-2">
                      <Badge tone={ep.ver === "2.0" ? "indigo" : "slate"}>{ep.ver}</Badge>
                    </td>
                    <td className="py-1.5 pl-2 font-mono text-slate-500 break-all">{ep.json}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Remitter Info Rules (Page 23) */}
        <Card title="Mandatory Remitter Info Format" subtitle="Required for ALL transactions regardless of amount (Page 23)">
          <div tabIndex={0} role="region" aria-label="Remitter Account Info Guide" className="table-wrapper">
            <table className="text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th scope="col" className="py-1.5 pr-2 font-semibold bg-white">Payment Mode</th>
                  <th scope="col" className="py-1.5 px-2 font-semibold bg-white">Expected Format</th>
                  <th scope="col" className="py-1.5 pl-2 font-semibold bg-white">Sample</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {remitterGuide.map(([mode, info]) => (
                  <tr key={mode}>
                    <td className="py-1.5 pr-2 font-medium text-slate-800 whitespace-nowrap">{mode}</td>
                    <td className="py-1.5 px-2 text-slate-600">{info.format}</td>
                    <td className="py-1.5 pl-2 font-mono text-slate-700 whitespace-nowrap">{info.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
