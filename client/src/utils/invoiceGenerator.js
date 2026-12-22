import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import JSZip from "jszip";
import { saveAs } from "file-saver";

const SELLER = {
  name: "WE_SELL",
  legalName: "WE_SELL E-Commerce Inc.",
  tagline: "Modern Digital Marketplace",
  addressLine1: "123 E-com Street, Tech City",
  addressLine2: "123 Market St, San Francisco, CA",
  email: "support@wesell.com",
  phone: "+91 123 456 7890",
  website: "wesellcom.vercel.app",
};

let cachedLogoPromise = null;

/**
 * Loads /logo.JPG once and converts it into a crisp rounded-corner PNG data URL
 * so jsPDF and standalone HTML invoices always embed the real WE_SELL logo reliably.
 */
export function loadLogoDataUrl() {
  if (cachedLogoPromise) return cachedLogoPromise;

  cachedLogoPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        // Rounded clip
        const r = 26;
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(size - r, 0);
        ctx.quadraticCurveTo(size, 0, size, r);
        ctx.lineTo(size, size - r);
        ctx.quadraticCurveTo(size, size, size - r, size);
        ctx.lineTo(r, size);
        ctx.quadraticCurveTo(0, size, 0, size - r);
        ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(img, 0, 0, size, size);
        resolve(canvas.toDataURL("image/png"));
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = "/logo.JPG";
  });

  return cachedLogoPromise;
}

/**
 * Derives consistent invoice metadata & totals directly from actual order fields.
 */
export function buildInvoiceSummary(order, user) {
  const createdDate = order?.createdAt ? new Date(order.createdAt) : new Date();
  const year = Number.isNaN(createdDate.getTime()) ? new Date().getFullYear() : createdDate.getFullYear();
  const rawId = String(order?._id || "000000");
  const shortId = rawId.slice(-6).toUpperCase();
  const invoiceNumber = `INV-${year}-${shortId}`;

  const items = (order?.orderItems || []).map((item, idx) => {
    const qty = Math.max(1, Number(item.qty) || 1);
    const unitPrice = Number(item.price) || 0;
    return {
      index: idx + 1,
      name: item.name || "Product",
      qty,
      unitPrice,
      lineTotal: unitPrice * qty,
      imageUrl: item.imageUrl || null,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const total = Number(order?.totalPrice ?? subtotal) || 0;
  const diff = Number((total - subtotal).toFixed(2));
  const discount = diff < -0.01 ? Math.abs(diff) : 0;
  const shipping = diff > 0.01 ? diff : 0;

  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);

  const paymentStatus = order?.isPaid
    ? "PAID"
    : order?.status === "Cancelled"
    ? "CANCELLED"
    : "UNPAID";

  return {
    invoiceNumber,
    shortId,
    orderId: rawId,
    createdDate,
    formattedDate: createdDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    formattedDateTime: createdDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    paidAtFormatted: order?.paidAt
      ? new Date(order.paidAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : null,
    items,
    totalQty,
    subtotal,
    discount,
    shipping,
    total,
    paymentStatus,
    orderStatus: order?.status || "Processing",
    paymentMethod: order?.paymentMethod || "Online Payment",
    transactionId: order?.paymentResult?.id || null,
    customerName: user?.name || order?.paymentResult?.email_address || "Valued Customer",
    customerEmail: user?.email || order?.paymentResult?.email_address || "",
    shippingAddress: {
      address: order?.shippingAddress?.address || "—",
      city: order?.shippingAddress?.city || "",
      postalCode: order?.shippingAddress?.postalCode || "",
      country: order?.shippingAddress?.country || "",
    },
    seller: SELLER,
  };
}

// ASCII-safe currency formatter for jsPDF standard Helvetica font (which lacks the ₹ glyph)
function formatPdfMoney(value) {
  const num = Number(value) || 0;
  const formatted = num.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `INR ${formatted}`;
}

function formatHtmlMoney(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
  }).format(num);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getQrDataUrl(orderId, explicitQr) {
  if (explicitQr) return explicitQr;
  if (typeof document === "undefined") return null;
  const canvas = document.getElementById(`qr-${orderId}`);
  if (!canvas) return null;
  try {
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

/**
 * Generates a modern, executive-grade jsPDF Tax Invoice / Payment Receipt.
 */
export async function generateInvoicePDF(
  order,
  user,
  { mode = "invoice", qrDataUrl = null, logoDataUrl = undefined } = {}
) {
  const summary = buildInvoiceSummary(order, user);
  const logo = logoDataUrl !== undefined ? logoDataUrl : await loadLogoDataUrl();
  const qr = getQrDataUrl(order._id, qrDataUrl);

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentW = pageW - margin * 2;

  const NAVY = [15, 23, 42];
  const BLUE = [29, 78, 216];
  const SLATE_700 = [51, 65, 85];
  const SLATE_500 = [100, 116, 139];
  const BORDER = [226, 232, 240];
  const SURFACE = [248, 250, 252];

  // Top Brand Accent Strip
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, 5, "F");
  doc.setFillColor(...BLUE);
  doc.rect(0, 0, 72, 5, "F");

  // Header Left: Logo + Brand Wordmark + Seller Details
  let brandTextX = margin;
  if (logo) {
    try {
      doc.addImage(logo, "PNG", margin, 14, 15, 15);
      brandTextX = margin + 19;
    } catch {
      brandTextX = margin;
    }
  } else {
    doc.setFillColor(...BLUE);
    doc.roundedRect(margin, 14, 14, 14, 3, 3, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("W", margin + 7, 23, { align: "center" });
    brandTextX = margin + 18;
  }

  doc.setTextColor(...NAVY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("WE_SELL", brandTextX, 20.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_500);
  doc.text(SELLER.tagline, brandTextX, 25.5);

  doc.setFontSize(8);
  doc.text(`${SELLER.addressLine1}  |  ${SELLER.email}`, margin, 35);
  doc.text(`${SELLER.addressLine2}  |  ${SELLER.phone}`, margin, 39.5);

  // Header Right: Document Title + Invoice Number + Status Badge
  const docTitle = mode === "receipt" ? "PAYMENT RECEIPT" : "TAX INVOICE";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(...NAVY);
  doc.text(docTitle, pageW - margin, 20.5, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...SLATE_500);
  doc.text(summary.invoiceNumber, pageW - margin, 26, { align: "right" });

  // Payment Status Pill Badge
  const badgeColor =
    summary.paymentStatus === "PAID"
      ? [22, 101, 52]
      : summary.paymentStatus === "CANCELLED"
      ? [153, 27, 27]
      : [180, 83, 9];
  const badgeBg =
    summary.paymentStatus === "PAID"
      ? [220, 252, 231]
      : summary.paymentStatus === "CANCELLED"
      ? [254, 226, 226]
      : [254, 243, 199];
  const badgeLabel = summary.paymentStatus;
  const badgeW = 24;
  const badgeX = pageW - margin - badgeW;
  doc.setFillColor(...badgeBg);
  doc.roundedRect(badgeX, 30.5, badgeW, 7, 3.5, 3.5, "F");
  doc.setTextColor(...badgeColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text(badgeLabel, badgeX + badgeW / 2, 35.1, { align: "center" });

  // Header Divider
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.4);
  doc.line(margin, 46, pageW - margin, 46);

  // Meta Info Grid — 3 Clean Cards
  const cardTop = 52;
  const cardH = 31;
  const cardGap = 4;
  const cardW = (contentW - cardGap * 2) / 3;

  const drawMetaCard = (idx, heading, lines) => {
    const x = margin + idx * (cardW + cardGap);
    doc.setFillColor(...SURFACE);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, cardTop, cardW, cardH, 2.5, 2.5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(...BLUE);
    doc.text(heading, x + 4, cardTop + 5.8);

    let ly = cardTop + 11.2;
    lines.forEach((line, i) => {
      if (!line) return;
      doc.setFont("helvetica", i === 0 ? "bold" : "normal");
      doc.setFontSize(i === 0 ? 9 : 8);
      doc.setTextColor(...(i === 0 ? NAVY : SLATE_700));
      const wrapped = doc.splitTextToSize(line, cardW - 8);
      doc.text(wrapped.slice(0, 2), x + 4, ly);
      ly += Math.min(wrapped.length, 2) * 4.2 + 0.5;
    });
  };

  drawMetaCard(0, "BILLED TO", [
    summary.customerName,
    summary.customerEmail || "Registered Customer",
    `Order #${summary.shortId}`,
  ]);

  const cityLine = [summary.shippingAddress.city, summary.shippingAddress.postalCode]
    .filter(Boolean)
    .join(", ");
  drawMetaCard(1, "SHIPPING ADDRESS", [
    summary.customerName,
    summary.shippingAddress.address,
    [cityLine, summary.shippingAddress.country].filter(Boolean).join(" · "),
  ]);

  drawMetaCard(2, "PAYMENT & ORDER", [
    summary.paymentMethod,
    `Issued: ${summary.formattedDate}`,
    summary.transactionId
      ? `Ref: ${summary.transactionId.slice(0, 18)}`
      : `Status: ${summary.orderStatus}`,
  ]);

  // Itemized Line-Items Table
  const tableStartY = cardTop + cardH + 9;
  autoTable(doc, {
    startY: tableStartY,
    margin: { left: margin, right: margin },
    head: [["#", "ITEM DESCRIPTION", "QTY", "UNIT PRICE", "AMOUNT"]],
    body: summary.items.map((item) => [
      String(item.index).padStart(2, "0"),
      item.name,
      String(item.qty),
      formatPdfMoney(item.unitPrice),
      formatPdfMoney(item.lineTotal),
    ]),
    theme: "plain",
    styles: {
      font: "helvetica",
      fontSize: 8.8,
      cellPadding: { top: 4.5, bottom: 4.5, left: 3.5, right: 3.5 },
      textColor: SLATE_700,
      lineColor: BORDER,
      lineWidth: { bottom: 0.25 },
      valign: "middle",
    },
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 7.4,
      cellPadding: { top: 4, bottom: 4, left: 3.5, right: 3.5 },
    },
    alternateRowStyles: {
      fillColor: [250, 251, 253],
    },
    columnStyles: {
      0: { cellWidth: 11, halign: "center", textColor: SLATE_500 },
      1: { cellWidth: "auto", textColor: NAVY, fontStyle: "bold" },
      2: { cellWidth: 16, halign: "center" },
      3: { cellWidth: 32, halign: "right" },
      4: { cellWidth: 34, halign: "right", fontStyle: "bold", textColor: NAVY },
    },
  });

  // Ensure enough vertical space for summary + QR block
  let y = (doc.lastAutoTable?.finalY || tableStartY + 30) + 10;
  if (y + 72 > pageH) {
    doc.addPage();
    y = 22;
  }

  // Left side below table: Digital Verification QR + Order Notes
  if (qr) {
    doc.setFillColor(...SURFACE);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(margin, y, 66, 36, 2.5, 2.5, "FD");
    try {
      doc.addImage(qr, "PNG", margin + 4, y + 4, 28, 28);
    } catch {
      // Ignore invalid QR image safely
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...NAVY);
    doc.text("Digital Verification", margin + 35, y + 11);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.9);
    doc.setTextColor(...SLATE_500);
    doc.text("Scan QR code to view", margin + 35, y + 16);
    doc.text("and verify this order", margin + 35, y + 19.8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(...BLUE);
    doc.text(`ID: ${summary.shortId}`, margin + 35, y + 26);
  } else {
    doc.setFillColor(...SURFACE);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(margin, y, 66, 26, 2.5, 2.5, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...NAVY);
    doc.text("Order Reference", margin + 5, y + 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(...SLATE_500);
    doc.text(summary.orderId, margin + 5, y + 14);
    doc.text(`Status: ${summary.orderStatus}`, margin + 5, y + 19.5);
  }

  // Right side: Totals Summary Card
  const boxW = 78;
  const boxX = pageW - margin - boxW;
  let sy = y + 3;

  const drawSumRow = (label, value, color = SLATE_700) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(...SLATE_500);
    doc.text(label, boxX + 3, sy);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...color);
    doc.text(value, pageW - margin - 3, sy, { align: "right" });
    sy += 6.5;
  };

  drawSumRow(`Subtotal (${summary.totalQty} ${summary.totalQty === 1 ? "item" : "items"})`, formatPdfMoney(summary.subtotal), NAVY);

  if (summary.discount > 0) {
    drawSumRow("Discount Applied", `- ${formatPdfMoney(summary.discount)}`, [21, 128, 61]);
  }

  drawSumRow(
    "Shipping & Handling",
    summary.shipping > 0 ? formatPdfMoney(summary.shipping) : "FREE",
    summary.shipping > 0 ? NAVY : [21, 128, 61]
  );

  // Highlighted Grand Total Bar
  sy += 1.5;
  doc.setFillColor(...NAVY);
  doc.roundedRect(boxX, sy - 4.5, boxW, 11.5, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(summary.paymentStatus === "PAID" ? "TOTAL PAID" : "TOTAL AMOUNT", boxX + 4.5, sy + 2.5);
  doc.setFontSize(11.5);
  doc.setTextColor(255, 255, 255);
  doc.text(formatPdfMoney(summary.total), pageW - margin - 4.5, sy + 2.7, { align: "right" });

  if (summary.paidAtFormatted) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...[21, 128, 61]);
    doc.text(`Payment confirmed on ${summary.paidAtFormatted}`, pageW - margin, sy + 12, { align: "right" });
  }

  // Terms & Thank You Note
  const noteY = Math.max(y + 46, sy + 22);
  if (noteY + 18 < pageH - 16) {
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.3);
    doc.line(margin, noteY, pageW - margin, noteY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(...NAVY);
    doc.text("Thank you for shopping with WE_SELL!", margin, noteY + 6.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_500);
    doc.text(
      "Eligible items can be returned within 30 days of delivery in original packaging. Need help? Reach us at support@wesell.com.",
      margin,
      noteY + 11.5
    );
    doc.text(
      "This is a computer-generated digital invoice issued by WE_SELL E-Commerce Inc. and does not require a physical signature.",
      margin,
      noteY + 15.8
    );
  }

  // Page Footer on all pages
  const pageCount = doc.internal.getNumberOfPages();
  for (let p = 1; p <= pageCount; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.line(margin, pageH - 12, pageW - margin, pageH - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.4);
    doc.setTextColor(...SLATE_500);
    doc.text(`${SELLER.legalName}  ·  ${SELLER.website}  ·  ${SELLER.email}`, margin, pageH - 7);
    doc.text(`Page ${p} of ${pageCount}`, pageW - margin, pageH - 7, { align: "right" });
  }

  return doc;
}

export async function downloadInvoicePDF(order, user, options = {}) {
  const summary = buildInvoiceSummary(order, user);
  const doc = await generateInvoicePDF(order, user, options);
  const prefix = options.mode === "receipt" ? "Receipt" : "Invoice";
  doc.save(`WE_SELL_${prefix}_${summary.shortId}.pdf`);
}

export async function downloadAllInvoicesZip(orders, user) {
  const zip = new JSZip();
  const logoDataUrl = await loadLogoDataUrl();

  for (const order of orders) {
    const summary = buildInvoiceSummary(order, user);
    const doc = await generateInvoicePDF(order, user, { logoDataUrl });
    zip.file(`WE_SELL_Invoice_${summary.shortId}.pdf`, doc.output("blob"));
  }

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, "WE_SELL_Invoices.zip");
}

/**
 * Generates a standalone, responsive, printable Digital HTML Invoice.
 * Looks identical to a modern web invoice when opened in any browser or printed.
 */
export async function downloadDigitalInvoiceHTML(order, user, { mode = "invoice", qrDataUrl = null } = {}) {
  const summary = buildInvoiceSummary(order, user);
  const logo = await loadLogoDataUrl();
  const qr = getQrDataUrl(order._id, qrDataUrl);
  const docTitle = mode === "receipt" ? "Payment Receipt" : "Tax Invoice";

  const statusColors =
    summary.paymentStatus === "PAID"
      ? { bg: "#dcfce7", text: "#166534", border: "#bbf7d0" }
      : summary.paymentStatus === "CANCELLED"
      ? { bg: "#fee2e2", text: "#991b1b", border: "#fecaca" }
      : { bg: "#fef3c7", text: "#92400e", border: "#fde68a" };

  const cityLine = [summary.shippingAddress.city, summary.shippingAddress.postalCode]
    .filter(Boolean)
    .join(", ");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>WE_SELL ${docTitle} — ${escapeHtml(summary.invoiceNumber)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px 16px;
      background: #f1f5f9;
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      -webkit-font-smoothing: antialiased;
    }
    .toolbar {
      max-width: 820px;
      margin: 0 auto 14px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .print-btn {
      background: #0f172a;
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 9px 16px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .print-btn:hover { background: #1e293b; }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
    }
    .accent-bar {
      height: 6px;
      background: linear-gradient(90deg, #1d4ed8 0%, #1d4ed8 32%, #0f172a 32%, #0f172a 100%);
    }
    .inner { padding: 36px 40px; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      padding-bottom: 24px;
      border-bottom: 1px solid #e2e8f0;
      flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand img { width: 48px; height: 48px; border-radius: 10px; object-fit: cover; border: 1px solid #e2e8f0; }
    .brand-monogram { width: 48px; height: 48px; border-radius: 10px; background: #1d4ed8; color: #fff; font-weight: 700; font-size: 22px; display: flex; align-items: center; justify-content: center; }
    .brand h1 { margin: 0; font-size: 22px; letter-spacing: -0.03em; }
    .brand p { margin: 2px 0 0; font-size: 12px; color: #64748b; }
    .seller-meta { margin-top: 12px; font-size: 12px; color: #64748b; line-height: 1.6; }
    .doc-meta { text-align: right; }
    .doc-meta h2 { margin: 0; font-size: 22px; letter-spacing: -0.02em; text-transform: uppercase; }
    .inv-num { margin: 4px 0 10px; font-size: 13px; color: #475569; font-variant-numeric: tabular-nums; }
    .status-pill {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      background: ${statusColors.bg};
      color: ${statusColors.text};
      border: 1px solid ${statusColors.border};
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      margin: 24px 0;
    }
    .meta-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 14px 16px;
    }
    .meta-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.09em; color: #1d4ed8; margin-bottom: 6px; }
    .meta-primary { font-size: 13.5px; font-weight: 600; color: #0f172a; margin-bottom: 2px; }
    .meta-sub { font-size: 12px; color: #475569; line-height: 1.5; word-break: break-word; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0 24px; }
    thead th {
      background: #0f172a;
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 11px 12px;
      text-align: left;
    }
    thead th.right, tbody td.right { text-align: right; }
    thead th.center, tbody td.center { text-align: center; }
    tbody td {
      padding: 12px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 13px;
      color: #334155;
      font-variant-numeric: tabular-nums;
    }
    tbody tr:nth-child(even) { background: #fafbfd; }
    tbody td.item-name { font-weight: 600; color: #0f172a; }
    .bottom-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      flex-wrap: wrap;
    }
    .qr-box {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 16px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
    }
    .qr-box img { width: 76px; height: 76px; border-radius: 4px; background: #fff; }
    .qr-text strong { display: block; font-size: 12px; margin-bottom: 3px; }
    .qr-text span { display: block; font-size: 11px; color: #64748b; line-height: 1.4; }
    .qr-text code { display: inline-block; margin-top: 4px; font-size: 11px; color: #1d4ed8; font-weight: 600; }
    .totals { min-width: 270px; flex: 0 0 280px; }
    .tot-row { display: flex; justify-content: space-between; padding: 6px 4px; font-size: 13px; color: #475569; font-variant-numeric: tabular-nums; }
    .tot-row strong { color: #0f172a; }
    .tot-row.green strong { color: #15803d; }
    .grand-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 8px;
      padding: 13px 16px;
      border-radius: 9px;
      background: #0f172a;
      color: #fff;
      font-variant-numeric: tabular-nums;
    }
    .grand-total span { font-size: 12px; font-weight: 600; color: #cbd5e1; letter-spacing: 0.05em; }
    .grand-total strong { font-size: 19px; }
    .paid-note { text-align: right; font-size: 11.5px; color: #15803d; margin-top: 6px; font-weight: 500; }
    .footer-note {
      margin-top: 28px;
      padding-top: 18px;
      border-top: 1px solid #e2e8f0;
      font-size: 12px;
      color: #64748b;
      line-height: 1.6;
    }
    .footer-note strong { color: #0f172a; }
    .sheet-footer {
      padding: 14px 40px;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: #64748b;
      flex-wrap: wrap;
      gap: 8px;
    }
    @media (max-width: 680px) {
      .inner { padding: 24px 20px; }
      .meta-grid { grid-template-columns: 1fr; }
      .doc-meta { text-align: left; }
      .totals { width: 100%; flex: 1 1 100%; }
      .sheet-footer { padding: 14px 20px; }
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      .sheet { box-shadow: none; border: none; border-radius: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="accent-bar"></div>
    <div class="inner">
      <div class="header">
        <div>
          <div class="brand">
            ${logo ? `<img src="${logo}" alt="WE_SELL Logo" />` : `<div class="brand-monogram">W</div>`}
            <div>
              <h1>WE_SELL</h1>
              <p>${escapeHtml(SELLER.tagline)}</p>
            </div>
          </div>
          <div class="seller-meta">
            ${escapeHtml(SELLER.addressLine1)} · ${escapeHtml(SELLER.email)}<br />
            ${escapeHtml(SELLER.addressLine2)} · ${escapeHtml(SELLER.phone)}
          </div>
        </div>
        <div class="doc-meta">
          <h2>${escapeHtml(docTitle)}</h2>
          <div class="inv-num">${escapeHtml(summary.invoiceNumber)}</div>
          <span class="status-pill">${escapeHtml(summary.paymentStatus)}</span>
        </div>
      </div>

      <div class="meta-grid">
        <div class="meta-card">
          <div class="meta-label">Billed To</div>
          <div class="meta-primary">${escapeHtml(summary.customerName)}</div>
          <div class="meta-sub">
            ${escapeHtml(summary.customerEmail || "Registered Customer")}<br />
            Order #${escapeHtml(summary.shortId)}
          </div>
        </div>
        <div class="meta-card">
          <div class="meta-label">Shipping Address</div>
          <div class="meta-primary">${escapeHtml(summary.customerName)}</div>
          <div class="meta-sub">
            ${escapeHtml(summary.shippingAddress.address)}<br />
            ${escapeHtml([cityLine, summary.shippingAddress.country].filter(Boolean).join(" · "))}
          </div>
        </div>
        <div class="meta-card">
          <div class="meta-label">Payment &amp; Order</div>
          <div class="meta-primary">${escapeHtml(summary.paymentMethod)}</div>
          <div class="meta-sub">
            Issued: ${escapeHtml(summary.formattedDateTime)}<br />
            ${summary.transactionId ? `Ref: ${escapeHtml(summary.transactionId)}` : `Status: ${escapeHtml(summary.orderStatus)}`}
          </div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th class="center" style="width:44px">#</th>
            <th>Item Description</th>
            <th class="center" style="width:64px">Qty</th>
            <th class="right" style="width:120px">Unit Price</th>
            <th class="right" style="width:128px">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${summary.items
            .map(
              (item) => `<tr>
            <td class="center">${String(item.index).padStart(2, "0")}</td>
            <td class="item-name">${escapeHtml(item.name)}</td>
            <td class="center">${item.qty}</td>
            <td class="right">${escapeHtml(formatHtmlMoney(item.unitPrice))}</td>
            <td class="right"><strong>${escapeHtml(formatHtmlMoney(item.lineTotal))}</strong></td>
          </tr>`
            )
            .join("")}
        </tbody>
      </table>

      <div class="bottom-grid">
        <div class="qr-box">
          ${qr ? `<img src="${qr}" alt="Order verification QR code" />` : ""}
          <div class="qr-text">
            <strong>Digital Verification</strong>
            <span>Scan to view &amp; verify order status online.</span>
            <code>ORDER #${escapeHtml(summary.shortId)}</code>
          </div>
        </div>

        <div class="totals">
          <div class="tot-row">
            <span>Subtotal (${summary.totalQty} ${summary.totalQty === 1 ? "item" : "items"})</span>
            <strong>${escapeHtml(formatHtmlMoney(summary.subtotal))}</strong>
          </div>
          ${
            summary.discount > 0
              ? `<div class="tot-row green"><span>Discount Applied</span><strong>−${escapeHtml(formatHtmlMoney(summary.discount))}</strong></div>`
              : ""
          }
          <div class="tot-row ${summary.shipping > 0 ? "" : "green"}">
            <span>Shipping &amp; Handling</span>
            <strong>${summary.shipping > 0 ? escapeHtml(formatHtmlMoney(summary.shipping)) : "FREE"}</strong>
          </div>
          <div class="grand-total">
            <span>${summary.paymentStatus === "PAID" ? "TOTAL PAID" : "TOTAL AMOUNT"}</span>
            <strong>${escapeHtml(formatHtmlMoney(summary.total))}</strong>
          </div>
          ${summary.paidAtFormatted ? `<div class="paid-note">Payment confirmed on ${escapeHtml(summary.paidAtFormatted)}</div>` : ""}
        </div>
      </div>

      <div class="footer-note">
        <strong>Thank you for shopping with WE_SELL!</strong><br />
        Eligible items may be returned within 30 days of delivery in original packaging. Need help? Contact ${escapeHtml(SELLER.email)}.<br />
        This is a computer-generated digital invoice and does not require a physical signature.
      </div>
    </div>
    <div class="sheet-footer">
      <span>${escapeHtml(SELLER.legalName)} · ${escapeHtml(SELLER.website)}</span>
      <span>${escapeHtml(summary.invoiceNumber)}</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const prefix = mode === "receipt" ? "Receipt" : "Invoice";
  saveAs(blob, `WE_SELL_${prefix}_${summary.shortId}.html`);
}
