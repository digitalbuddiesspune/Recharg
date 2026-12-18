import { formatRupeesFromPaise } from "./api";
import { getOperatorLogoUrl } from "../components/OperatorLogo";

function escapeHtml(val) {
  return String(val ?? "—")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function fetchAsDataUrl(url) {
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Generates and downloads a standalone, offline-ready Bharat Connect
 * B-Assured digital & 210mm print receipt HTML file.
 */
export async function downloadBAssuredReceipt(receipt) {
  if (!receipt) return;

  let bAssuredSvg = "";
  try {
    const resp = await fetch("/brand/b-assured.svg");
    if (resp.ok) bAssuredSvg = await resp.text();
  } catch {
    // Proceed cleanly even if SVG inline fetch fails
  }

  const operatorLogoPath = getOperatorLogoUrl(receipt.billerId, receipt.billerName);
  const operatorLogoDataUrl = operatorLogoPath ? await fetchAsDataUrl(operatorLogoPath) : null;

  const billAmountPaise = Number(receipt.respAmount || 0);
  const ccfTotalPaise = Number(
    receipt.ccfTotalPaise ?? receipt.custConvFee ?? 0
  );
  const gstPaise = Number(receipt.gstPaise || 0);
  const baseCcfPaise = Number(
    receipt.baseCcfPaise ?? Math.max(0, ccfTotalPaise - gstPaise)
  );
  const grandTotalPaise = billAmountPaise + ccfTotalPaise;

  const billerInitials = String(receipt.billerName || "RC")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase();

  const detailRows = [
    ["B-Connect Txn ID", receipt.txnRefId],
    ["Approval Ref No.", receipt.approvalRefNumber || "—"],
    ["Biller Name", receipt.billerName],
    ["Customer Name", receipt.respCustomerName || "—"],
    ["Customer Number", receipt.customerNumber || "—"],
    ["Registered Mobile No.", receipt.registeredMobile || "—"],
    ["Bill Number", receipt.billNumber || "—"],
    ["Bill Date", receipt.billDate || "—"],
    ["Bill Period", receipt.billPeriod || "—"],
    ["Bill Due Date", receipt.dueDate || "—"],
    ["Payment Mode", receipt.paymentMode || "—"],
    ["Payment Channel", receipt.paymentChannel || "INT"],
    ...((receipt.inputParams?.input || []).map((inp) => [
      inp.paramName,
      inp.paramValue,
    ])),
    ["Transaction Date & Time", receipt.paidAt || "—"],
    ["Status", receipt.txnStatus || "SUCCESS"],
  ];

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>B-Assured Receipt - ${escapeHtml(receipt.txnRefId)}</title>
<style>
  @page { size: 210mm auto; margin: 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; }
  .sheet { max-width: 210mm; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 16px; padding: 28px; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 18px; border-bottom: 1px solid #e2e8f0; }
  .biller { display: flex; align-items: center; gap: 12px; }
  .badge { width: 46px; height: 46px; border-radius: 10px; background: #ffffff; border: 1px solid #e2e8f0; color: #0f172a; font-weight: 800; font-size: 13px; padding: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; }
  .badge img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .biller-cat { font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: #64748b; font-weight: 700; margin: 0; }
  .biller-name { font-size: 17px; font-weight: 800; margin: 2px 0 0; }
  .assured svg { height: 56px; width: auto; display: block; }
  .status-box { margin-top: 18px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  .status-title { font-size: 16px; font-weight: 800; color: #065f46; margin: 0; }
  .status-sub { font-size: 12px; color: #334155; margin: 4px 0 0; }
  .status-amt { font-size: 22px; font-weight: 900; color: #047857; margin: 0; text-align: right; }
  h2 { margin: 22px 0 10px; font-size: 11px; text-transform: uppercase; letter-spacing: .08em; color: #64748b; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 28px; font-size: 12px; }
  .row { display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid #f1f5f9; }
  .k { color: #64748b; }
  .v { font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; text-align: right; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; border: 1px solid #e2e8f0; }
  th { background: #f8fafc; color: #475569; text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
  td { padding: 10px 12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  th.num, td.num { text-align: right; }
  .foot { margin-top: 18px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }
  @media print { body { background: #fff; padding: 0; } .sheet { border: 0; padding: 0; } .assured svg { height: 30mm; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div class="biller">
        <div class="badge">${operatorLogoDataUrl ? `<img src="${operatorLogoDataUrl}" alt="${escapeHtml(receipt.billerName)}" />` : escapeHtml(billerInitials)}</div>
        <div>
          <p class="biller-cat">${escapeHtml(receipt.billerCategory)}</p>
          <p class="biller-name">${escapeHtml(receipt.billerName)}</p>
        </div>
      </div>
      <div class="assured">${bAssuredSvg || "<strong>B-ASSURED</strong>"}</div>
    </div>

    <div class="status-box">
      <div>
        <p class="status-title">Payment Successful (${escapeHtml(receipt.txnStatus || "SUCCESS")})</p>
        <p class="status-sub">Paid via Recharg · ${escapeHtml(receipt.paidAt)}</p>
      </div>
      <p class="status-amt">${escapeHtml(formatRupeesFromPaise(grandTotalPaise))}</p>
    </div>

    <h2>Bharat Connect Digital Receipt</h2>
    <div class="grid">
      ${detailRows
        .map(
          ([k, v]) =>
            `<div class="row"><span class="k">${escapeHtml(k)}</span><span class="v">${escapeHtml(v)}</span></div>`
        )
        .join("")}
    </div>

    <table>
      <thead>
        <tr>
          <th>B-Connect Txn ID</th>
          <th class="num">Bill Amount</th>
          <th class="num">CCF</th>
          <th class="num">GST</th>
          <th class="num">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${escapeHtml(receipt.txnRefId)}</strong></td>
          <td class="num">${escapeHtml(formatRupeesFromPaise(billAmountPaise))}</td>
          <td class="num">${escapeHtml(formatRupeesFromPaise(baseCcfPaise))}</td>
          <td class="num">${escapeHtml(formatRupeesFromPaise(gstPaise))}</td>
          <td class="num"><strong>${escapeHtml(formatRupeesFromPaise(grandTotalPaise))}</strong></td>
        </tr>
      </tbody>
    </table>

    <div class="foot">Dramivo Private Limited · Bharat Connect (BBPS) Consumer Receipt · operations@recharg.co</div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Recharg-Receipt-${receipt.txnRefId || Date.now()}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
