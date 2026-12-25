import type { QkDocument, QkDocumentLine } from "@nimasu/types";

export interface QkLineComputed extends QkDocumentLine {
  taxable: number;
  taxAmount: number;
  total: number;
}

export interface QkDocumentTotals {
  lines: QkLineComputed[];
  subtotal: number;
  /** Intra-state (seller state === buyer state) splits into CGST + SGST. */
  intraState: boolean;
  cgst: number;
  sgst: number;
  igst: number;
  taxTotal: number;
  grandTotal: number;
}

export function computeDocumentTotals(doc: QkDocument): QkDocumentTotals {
  const intraState =
    !!doc.seller.stateCode &&
    !!doc.buyer.stateCode &&
    doc.seller.stateCode === doc.buyer.stateCode;

  let subtotal = 0;
  let taxTotal = 0;

  const lines: QkLineComputed[] = doc.lines.map((l) => {
    const taxable = round2(l.qty * l.rate);
    const taxAmount = round2((taxable * (l.taxRate ?? 0)) / 100);
    subtotal += taxable;
    taxTotal += taxAmount;
    return { ...l, taxable, taxAmount, total: round2(taxable + taxAmount) };
  });

  subtotal = round2(subtotal);
  taxTotal = round2(taxTotal);

  const cgst = intraState ? round2(taxTotal / 2) : 0;
  const sgst = intraState ? round2(taxTotal - cgst) : 0;
  const igst = intraState ? 0 : taxTotal;

  return {
    lines,
    subtotal,
    intraState,
    cgst,
    sgst,
    igst,
    taxTotal,
    grandTotal: round2(subtotal + taxTotal),
  };
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function esc(s: string | undefined | null): string {
  if (s == null) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(n: number, currency: string): string {
  return `${currency} ${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Renders a Quickito document to a fully self-contained printable HTML string.
 * The browser's print-to-PDF (or a headless renderer) turns this into the PDF;
 * mobile can load it in a WebView and share. One renderer for every document type.
 */
export function renderDocumentHtml(doc: QkDocument): string {
  const currency = doc.currency ?? "INR";
  const t = computeDocumentTotals(doc);
  const s = doc.seller;

  const sellerAddr = [s.address, s.stateCode ? `State code: ${s.stateCode}` : ""]
    .filter(Boolean)
    .map(esc)
    .join("<br/>");
  const buyerAddr = [doc.buyer.address, doc.buyer.stateCode ? `State code: ${doc.buyer.stateCode}` : ""]
    .filter(Boolean)
    .map(esc)
    .join("<br/>");

  const rows = t.lines
    .map(
      (l, i) => `
      <tr>
        <td class="c">${i + 1}</td>
        <td>${esc(l.description)}</td>
        <td class="c">${esc(l.hsn)}</td>
        <td class="r">${l.qty}${l.uom ? " " + esc(l.uom) : ""}</td>
        <td class="r">${money(l.rate, currency)}</td>
        <td class="r">${l.taxRate ?? 0}%</td>
        <td class="r">${money(l.total, currency)}</td>
      </tr>`
    )
    .join("");

  const taxRows = t.intraState
    ? `<tr><td>CGST</td><td class="r">${money(t.cgst, currency)}</td></tr>
       <tr><td>SGST</td><td class="r">${money(t.sgst, currency)}</td></tr>`
    : `<tr><td>IGST</td><td class="r">${money(t.igst, currency)}</td></tr>`;

  const bank =
    s.bankName || s.bankAccountNo
      ? `<div class="bank"><strong>Bank:</strong> ${esc(s.bankName)} · A/C ${esc(s.bankAccountNo)} · IFSC ${esc(s.bankIfsc)} ${s.bankBranch ? "· " + esc(s.bankBranch) : ""}</div>`
      : "";

  const compliance =
    doc.irn || doc.ewayBillNo
      ? `<div class="compliance">${doc.irn ? `<div><strong>IRN:</strong> ${esc(doc.irn)}</div>` : ""}${doc.ewayBillNo ? `<div><strong>E-Way Bill:</strong> ${esc(doc.ewayBillNo)}</div>` : ""}</div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${esc(doc.title)} ${esc(doc.number)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color: #111; margin: 0; padding: 24px; font-size: 12px; }
  .doc { max-width: 800px; margin: 0 auto; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 12px; }
  .logo { max-height: 56px; max-width: 180px; }
  .seller-name { font-size: 16px; font-weight: 700; }
  .muted { color: #555; }
  .title { text-align: right; }
  .title h1 { font-size: 20px; margin: 0 0 4px; text-transform: uppercase; letter-spacing: 0.5px; }
  .parties { display: flex; gap: 24px; margin: 16px 0; }
  .parties > div { flex: 1; }
  .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #888; margin-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; }
  th { background: #f4f4f5; font-size: 10px; text-transform: uppercase; letter-spacing: 0.4px; }
  td.r, th.r { text-align: right; }
  td.c, th.c { text-align: center; }
  .totals { width: 300px; margin-left: auto; margin-top: 12px; }
  .totals td { border: none; padding: 3px 8px; }
  .grand { font-weight: 700; border-top: 2px solid #111 !important; font-size: 14px; }
  .terms { margin-top: 20px; white-space: pre-wrap; color: #333; }
  .bank, .compliance { margin-top: 12px; color: #333; }
  .compliance div { margin-top: 2px; }
  @media print { body { padding: 0; } }
</style></head>
<body><div class="doc">
  <div class="head">
    <div>
      ${s.logoUrl ? `<img class="logo" src="${esc(s.logoUrl)}" alt="logo"/><br/>` : ""}
      <div class="seller-name">${esc(s.legalName)}</div>
      <div class="muted">${sellerAddr}</div>
      ${s.gstin ? `<div class="muted">GSTIN: ${esc(s.gstin)}</div>` : ""}
      ${s.phone || s.email ? `<div class="muted">${esc(s.phone)} ${s.email ? "· " + esc(s.email) : ""}</div>` : ""}
    </div>
    <div class="title">
      <h1>${esc(doc.title)}</h1>
      <div><strong>No:</strong> ${esc(doc.number)}</div>
      <div><strong>Date:</strong> ${esc(doc.date)}</div>
    </div>
  </div>

  <div class="parties">
    <div>
      <div class="label">Bill To</div>
      <div><strong>${esc(doc.buyer.name)}</strong></div>
      <div class="muted">${buyerAddr}</div>
      ${doc.buyer.gstin ? `<div class="muted">GSTIN: ${esc(doc.buyer.gstin)}</div>` : ""}
    </div>
  </div>

  <table>
    <thead><tr>
      <th class="c">#</th><th>Description</th><th class="c">HSN</th>
      <th class="r">Qty</th><th class="r">Rate</th><th class="r">Tax</th><th class="r">Amount</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>

  <table class="totals">
    <tr><td>Subtotal</td><td class="r">${money(t.subtotal, currency)}</td></tr>
    ${taxRows}
    <tr class="grand"><td>Total</td><td class="r">${money(t.grandTotal, currency)}</td></tr>
  </table>

  ${bank}
  ${compliance}
  ${doc.notes ? `<div class="terms"><strong>Notes:</strong>\n${esc(doc.notes)}</div>` : ""}
  ${doc.terms ? `<div class="terms"><strong>Terms &amp; Conditions:</strong>\n${esc(doc.terms)}</div>` : ""}
</div></body></html>`;
}

