import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { QRCodeCanvas } from "qrcode.react";
import { formatINR } from "../config/api";
import {
  buildInvoiceSummary,
  downloadDigitalInvoiceHTML,
  downloadInvoicePDF,
} from "../utils/invoiceGenerator";
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  PrinterIcon,
} from "./ui/Icons";
import "./InvoiceModal.css";

const STEPS = ["Placed", "Processing", "Shipped", "Delivered"];

function getCompletedStepIndex(status) {
  if (status === "Delivered") return 3;
  if (status === "Shipped") return 2;
  if (status === "Processing") return 1;
  return 0;
}

export default function InvoiceModal({ order, user, mode = "invoice", onClose }) {
  const [busyPdf, setBusyPdf] = useState(false);
  const [busyHtml, setBusyHtml] = useState(false);
  const qrWrapRef = useRef(null);

  useEffect(() => {
    if (!order) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [order, onClose]);

  if (!order) return null;

  const summary = buildInvoiceSummary(order, user);
  const isReceipt = mode === "receipt";
  const docTitle = isReceipt ? "PAYMENT RECEIPT" : "TAX INVOICE";
  const activeStep = getCompletedStepIndex(summary.orderStatus);
  const isCancelled = summary.orderStatus === "Cancelled";
  const cityLine = [summary.shippingAddress.city, summary.shippingAddress.postalCode]
    .filter(Boolean)
    .join(", ");

  const extractQrDataUrl = () => {
    const canvas = qrWrapRef.current?.querySelector("canvas");
    if (!canvas) return null;
    try {
      return canvas.toDataURL("image/png");
    } catch {
      return null;
    }
  };

  const handleDownloadPdf = async () => {
    setBusyPdf(true);
    try {
      await downloadInvoicePDF(order, user, { mode, qrDataUrl: extractQrDataUrl() });
      toast.success(isReceipt ? "PDF receipt downloaded" : "PDF invoice downloaded");
    } catch (err) {
      toast.error(err?.message || "Failed to generate PDF");
    } finally {
      setBusyPdf(false);
    }
  };

  const handleDownloadHtml = async () => {
    setBusyHtml(true);
    try {
      await downloadDigitalInvoiceHTML(order, user, { mode, qrDataUrl: extractQrDataUrl() });
      toast.success("Digital HTML invoice saved");
    } catch (err) {
      toast.error(err?.message || "Failed to export digital invoice");
    } finally {
      setBusyHtml(false);
    }
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(summary.invoiceNumber);
      toast.success("Invoice number copied");
    } catch {
      toast.error("Could not copy invoice number");
    }
  };

  const statusClass =
    summary.paymentStatus === "PAID"
      ? "paid"
      : summary.paymentStatus === "CANCELLED"
      ? "cancelled"
      : "unpaid";

  return (
    <div
      className="invoice-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={isReceipt ? "Digital Payment Receipt" : "Digital Invoice"}
      onClick={onClose}
    >
      <div className="invoice-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Floating Action Toolbar */}
        <div className="invoice-toolbar">
          <div className="invoice-toolbar-left">
            <span>{isReceipt ? "Digital Receipt" : "Digital Invoice"}</span>
            <span className="invoice-toolbar-id">· {summary.invoiceNumber}</span>
          </div>

          <div className="invoice-toolbar-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleCopyNumber}
              title="Copy invoice number"
            >
              <CopyIcon size={14} /> Copy #
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.print()}
            >
              <PrinterIcon size={14} /> Print
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={busyHtml}
              onClick={handleDownloadHtml}
            >
              <FileTextIcon size={14} /> {busyHtml ? "Saving..." : "Digital HTML"}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={busyPdf}
              onClick={handleDownloadPdf}
            >
              <DownloadIcon size={14} /> {busyPdf ? "Building PDF..." : "Download PDF"}
            </button>
            <button
              type="button"
              className="modal-close"
              aria-label="Close invoice preview"
              onClick={onClose}
            >
              <CloseIcon size={18} />
            </button>
          </div>
        </div>

        {/* Crisp Digital Paper Sheet */}
        <article className="invoice-sheet">
          <div className="invoice-accent-bar" aria-hidden="true" />
          <div className="invoice-sheet-body">
            {/* Header */}
            <header className="invoice-head">
              <div>
                <div className="invoice-brand-row">
                  <img src="/logo.JPG" alt="WE_SELL" className="invoice-brand-logo" />
                  <div>
                    <div className="invoice-brand-name">WE_SELL</div>
                    <div className="invoice-brand-tagline">{summary.seller.tagline}</div>
                  </div>
                </div>
                <div className="invoice-seller-lines">
                  {summary.seller.addressLine1} · {summary.seller.email}
                  <br />
                  {summary.seller.addressLine2} · {summary.seller.phone}
                </div>
              </div>

              <div className="invoice-doc-right">
                <h2 className="invoice-doc-type">{docTitle}</h2>
                <div className="invoice-doc-num">{summary.invoiceNumber}</div>
                <span className={`inv-status-pill ${statusClass}`}>{summary.paymentStatus}</span>
              </div>
            </header>

            {/* Live Order Progress Stepper */}
            {!isCancelled && (
              <div className="invoice-stepper" aria-label="Order progress">
                {STEPS.map((step, idx) => {
                  const isCompleted = idx < activeStep;
                  const isCurrent = idx === activeStep;
                  return (
                    <div
                      key={step}
                      className={`invoice-step ${isCompleted ? "completed" : ""} ${
                        isCurrent ? "active" : ""
                      }`}
                    >
                      <span className="invoice-step-dot">
                        {isCompleted || (step === "Delivered" && isCurrent) ? (
                          <CheckIcon size={12} />
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <span className="invoice-step-label">{step}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 3-Column Billing, Shipping & Payment Details */}
            <div className="invoice-meta-grid">
              <div className="invoice-meta-card">
                <div className="invoice-meta-heading">Billed To</div>
                <div className="invoice-meta-primary">{summary.customerName}</div>
                <div className="invoice-meta-sub">
                  {summary.customerEmail || "Registered Customer"}
                  <br />
                  Order #{summary.shortId}
                </div>
              </div>

              <div className="invoice-meta-card">
                <div className="invoice-meta-heading">Shipping Address</div>
                <div className="invoice-meta-primary">{summary.customerName}</div>
                <div className="invoice-meta-sub">
                  {summary.shippingAddress.address}
                  <br />
                  {[cityLine, summary.shippingAddress.country].filter(Boolean).join(" · ")}
                </div>
              </div>

              <div className="invoice-meta-card">
                <div className="invoice-meta-heading">Payment &amp; Order</div>
                <div className="invoice-meta-primary">{summary.paymentMethod}</div>
                <div className="invoice-meta-sub">
                  Issued: {summary.formattedDateTime}
                  <br />
                  {summary.transactionId
                    ? `Ref: ${summary.transactionId}`
                    : `Status: ${summary.orderStatus}`}
                </div>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="invoice-table-wrap">
              <table className="invoice-table">
                <thead>
                  <tr>
                    <th className="center" style={{ width: "44px" }}>
                      #
                    </th>
                    <th>Item Description</th>
                    <th className="center" style={{ width: "64px" }}>
                      Qty
                    </th>
                    <th className="right" style={{ width: "120px" }}>
                      Unit Price
                    </th>
                    <th className="right" style={{ width: "126px" }}>
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {summary.items.map((item) => (
                    <tr key={`${summary.orderId}-${item.index}`}>
                      <td className="center">{String(item.index).padStart(2, "0")}</td>
                      <td>
                        <div className="invoice-item-cell">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt=""
                              className="invoice-item-thumb"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          )}
                          <span>{item.name}</span>
                        </div>
                      </td>
                      <td className="center">{item.qty}</td>
                      <td className="right">{formatINR(item.unitPrice)}</td>
                      <td className="right">
                        <strong>{formatINR(item.lineTotal)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* QR Verification & Totals */}
            <div className="invoice-bottom">
              <div className="invoice-qr-card">
                <div className="invoice-qr-box" ref={qrWrapRef}>
                  <QRCodeCanvas
                    value={`${window.location.origin}/history`}
                    size={78}
                    level="M"
                  />
                </div>
                <div className="invoice-qr-text">
                  <strong>Digital Verification</strong>
                  <span>Scan to verify and track your WE_SELL order anytime.</span>
                  <code className="invoice-qr-ref">ORDER #{summary.shortId}</code>
                </div>
              </div>

              <div className="invoice-totals">
                <div className="invoice-tot-row">
                  <span>
                    Subtotal ({summary.totalQty} {summary.totalQty === 1 ? "item" : "items"})
                  </span>
                  <strong>{formatINR(summary.subtotal)}</strong>
                </div>
                {summary.discount > 0 && (
                  <div className="invoice-tot-row savings">
                    <span>Discount Applied</span>
                    <strong>−{formatINR(summary.discount)}</strong>
                  </div>
                )}
                <div className={`invoice-tot-row ${summary.shipping > 0 ? "" : "savings"}`}>
                  <span>Shipping &amp; Handling</span>
                  <strong>{summary.shipping > 0 ? formatINR(summary.shipping) : "FREE"}</strong>
                </div>
                <div className="invoice-grand-bar">
                  <span>{summary.paymentStatus === "PAID" ? "TOTAL PAID" : "TOTAL AMOUNT"}</span>
                  <strong>{formatINR(summary.total)}</strong>
                </div>
                {summary.paidAtFormatted && (
                  <div className="invoice-paid-stamp">
                    Payment confirmed on {summary.paidAtFormatted}
                  </div>
                )}
              </div>
            </div>

            {/* Thank you & legal note */}
            <div className="invoice-notes">
              <strong>Thank you for shopping with WE_SELL!</strong>
              <br />
              Eligible items may be returned within 30 days of delivery in original packaging.
              Need assistance? Email {summary.seller.email}.
              <br />
              This is a computer-generated digital invoice and does not require a physical signature.
            </div>
          </div>

          <footer className="invoice-sheet-footer">
            <span>
              {summary.seller.legalName} · {summary.seller.website}
            </span>
            <span>{summary.invoiceNumber}</span>
          </footer>
        </article>
      </div>
    </div>
  );
}
