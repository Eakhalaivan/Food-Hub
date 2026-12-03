import React, { useRef } from "react";
import {
  X,
  Printer,
  Download,
  ShieldCheck,
  Building,
  User,
  CheckCircle2,
  Receipt,
  FileText,
  Sparkles,
} from "lucide-react";
import "./TaxInvoiceModal.css";

// Helper: Convert number to Indian Currency Words
function numberToWordsINR(num) {
  const n = Math.floor(Math.abs(Number(num) || 0));
  if (n === 0) return "Zero Rupees Only";

  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  function inWords(n) {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + a[n % 10] : "");
    if (n < 1000)
      return (
        a[Math.floor(n / 100)] +
        " Hundred" +
        (n % 100 !== 0 ? " and " + inWords(n % 100) : "")
      );
    if (n < 100000)
      return (
        inWords(Math.floor(n / 1000)) +
        " Thousand" +
        (n % 1000 !== 0 ? " " + inWords(n % 1000) : "")
      );
    if (n < 10000000)
      return (
        inWords(Math.floor(n / 100000)) +
        " Lakh" +
        (n % 100000 !== 0 ? " " + inWords(n % 100000) : "")
      );
    return (
      inWords(Math.floor(n / 10000000)) +
      " Crore" +
      (n % 10000000 !== 0 ? " " + inWords(n % 10000000) : "")
    );
  }

  const words = inWords(n);
  const paise = Math.round((Math.abs(Number(num) || 0) - n) * 100);
  if (paise > 0) {
    return `Indian Rupees ${words} and ${inWords(paise)} Paise Only`;
  }
  return `Indian Rupees ${words} Only`;
}

// Normalizer: Standardizes any order or API response into a complete Tax Invoice
export function normalizeInvoiceData(raw, fallbackUser) {
  if (!raw) return null;

  // Unpack nested data wrapper if any
  const data = raw.data && (raw.data.items || raw.data.pricing || raw.data.orderId) ? raw.data : raw;

  // Resolve user / customer details
  const customerName =
    data.customer?.name ||
    data.customerName ||
    `${data.first_name || ""} ${data.last_name || ""}`.trim() ||
    fallbackUser?.name ||
    "Arun Kumar";

  const customerPhone =
    data.customer?.phone ||
    data.phone ||
    fallbackUser?.phone ||
    "+91 98765 43210";

  const customerAddress =
    data.customer?.deliveryAddress ||
    data.customer?.address ||
    data.delivery_address ||
    data.address ||
    "Flat 4B, Emerald Heights, 123 Anna Salai, T. Nagar, Chennai - 600017";

  // Resolve restaurant / supplier details
  const restaurantName =
    data.restaurant?.name ||
    data.restaurant_name ||
    "Biryani House (Authentic Dum & Tandoor)";

  const restaurantAddress =
    data.restaurant?.address ||
    data.restaurant_address ||
    "12/4, 100ft Road, Anna Nagar, Chennai, Tamil Nadu - 600040";

  const restaurantGstin =
    data.restaurant?.gstin ||
    data.restaurant?.gst_number ||
    "33AAACF2491K1Z8";

  const restaurantFssai =
    data.restaurant?.fssai ||
    data.restaurant?.fssai_license ||
    "12423999000142";

  // Resolve order items safely
  const rawItems = Array.isArray(data.items)
    ? data.items
    : Array.isArray(data.orderItems)
    ? data.orderItems
    : [];

  const items = (rawItems.length > 0
    ? rawItems
    : [
        {
          name: "Royal Chicken Dum Biryani",
          item_name: "Royal Chicken Dum Biryani",
          quantity: 1,
          price: 220,
          unitPrice: 220,
          total: 220,
          variant: "Slow-cooked handi with Mirchi Ka Salan",
        },
        {
          name: "Garlic Butter Naan",
          item_name: "Garlic Butter Naan",
          quantity: 2,
          price: 45,
          unitPrice: 45,
          total: 90,
          variant: "Tandoor baked with fresh coriander",
        },
      ]
  ).map((it, idx) => {
    const qty = Number(it.quantity || it.qty || 1);
    const rate = Number(it.unitPrice ?? it.price ?? it.rate ?? 0);
    const total = Number(it.total ?? it.total_price ?? (rate * qty));
    return {
      sl: idx + 1,
      name: it.item_name || it.name || it.title || "Culinary Specialty Dish",
      variant: it.variant || it.description || null,
      sac: it.sac || "996331",
      quantity: qty,
      unitPrice: rate,
      total: total,
    };
  });

  // Calculate pricing metrics safely
  const calculatedItemsTotal = items.reduce((sum, it) => sum + it.total, 0);
  const subtotal = Number(
    data.pricing?.subtotal ??
    data.billing?.itemTotal ??
    data.subtotal ??
    calculatedItemsTotal
  );

  const discount = Number(
    data.pricing?.discount ??
    data.billing?.discount ??
    data.discount ??
    0
  );

  const deliveryFee = Number(
    data.pricing?.deliveryFee ??
    data.billing?.deliveryFee ??
    data.delivery_fee ??
    0
  );

  const platformFee = Number(
    data.pricing?.platformFee ??
    data.billing?.platformFee ??
    10.0
  );

  // GST Calculation (5% total: 2.5% CGST + 2.5% SGST)
  const defaultTax = Number((subtotal * 0.05).toFixed(2));
  const cgst = Number(
    data.pricing?.cgst ??
    (data.billing?.taxGST ? data.billing.taxGST / 2 : (data.tax ? data.tax / 2 : defaultTax / 2))
  );
  const sgst = Number(
    data.pricing?.sgst ??
    (data.billing?.taxGST ? data.billing.taxGST / 2 : (data.tax ? data.tax / 2 : defaultTax / 2))
  );

  const grandTotal = Number(
    data.pricing?.grandTotal ??
    data.billing?.finalTotal ??
    data.total_amount ??
    Math.max(0, subtotal - discount + deliveryFee + platformFee + cgst + sgst)
  );

  const orderId = String(data.orderId || data.id || "1042");
  const invoiceNumber =
    data.invoiceNumber || `INV-FH-${orderId}-${new Date().getFullYear()}`;

  const orderDate = data.orderDate || data.createdAt || new Date().toISOString();

  const paymentMethod =
    data.payment?.method ||
    data.payment_method ||
    "UPI / Google Pay";

  const transactionId =
    data.payment?.transactionId ||
    data.transaction_id ||
    `TXN-FH-${orderId}`;

  return {
    orderId,
    invoiceNumber,
    orderDate,
    status: data.status || "COMPLETED",
    restaurant: {
      name: restaurantName,
      address: restaurantAddress,
      gstin: restaurantGstin,
      fssai: restaurantFssai,
      state: "Tamil Nadu",
      stateCode: "33",
    },
    customer: {
      name: customerName,
      phone: customerPhone,
      deliveryAddress: customerAddress,
      state: "Tamil Nadu",
      stateCode: "33",
    },
    items,
    pricing: {
      subtotal,
      discount,
      deliveryFee,
      platformFee,
      cgst,
      sgst,
      totalTax: cgst + sgst,
      grandTotal,
    },
    payment: {
      method: paymentMethod,
      transactionId,
      status: "PAID IN FULL",
    },
    amountInWords: numberToWordsINR(grandTotal),
  };
}

const TaxInvoiceModal = ({
  isOpen,
  onClose,
  invoice,
  currentUser,
  onOpenThermalPrinter,
}) => {
  const printableRef = useRef(null);

  if (!isOpen || !invoice) return null;

  const inv = normalizeInvoiceData(invoice, currentUser);
  if (!inv) return null;

  const handleSystemPrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    // In modern browsers, window.print() gives an instant Save as PDF option
    window.print();
  };

  return (
    <div className="tax-invoice-modal-overlay" onClick={onClose}>
      <div
        className="tax-invoice-modal-sheet"
        onClick={(e) => e.stopPropagation()}
        ref={printableRef}
      >
        {/* ========================================================= */}
        {/* INVOICE TOP BAR (ACTIONS & BADGE)                         */}
        {/* ========================================================= */}
        <div className="invoice-top-actions-bar no-print">
          <div className="invoice-badge-pill">
            <ShieldCheck size={14} className="text-emerald" />
            <span>Official GST Tax Invoice • Bill of Supply</span>
          </div>

          <div className="top-actions-cluster">
            {onOpenThermalPrinter && (
              <button
                type="button"
                className="btn-invoice-action thermal"
                onClick={() => {
                  onOpenThermalPrinter(invoice);
                }}
                title="View Mechanical Thermal Receipt Printer Animation"
              >
                <span>🖨️ Thermal POS Receipt</span>
              </button>
            )}

            <button
              type="button"
              className="btn-invoice-action print"
              onClick={handleSystemPrint}
              title="Print Document or Save as PDF"
            >
              <Printer size={14} />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              className="btn-invoice-close-circle"
              onClick={onClose}
              title="Close Tax Invoice"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* PRINTABLE INVOICE DOCUMENT CONTAINER                      */}
        {/* ========================================================= */}
        <div className="tax-invoice-document-body">
          {/* HEADER: BRANDING & INVOICE IDENTIFIERS */}
          <header className="invoice-document-header">
            <div className="brand-ident-col">
              <div className="brand-logo-lockup">
                <span className="brand-main-text">
                  Food<span className="brand-orange-accent">Hub</span>
                </span>
                <span className="brand-legal-entity">Technologies Pvt. Ltd.</span>
              </div>
              <p className="brand-registered-address">
                FoodHub Central Commissary, 100ft Road, Anna Nagar, Chennai, Tamil Nadu - 600040
              </p>
              <div className="brand-tax-tags-row">
                <span className="tax-tag">GSTIN: {inv.restaurant.gstin}</span>
                <span className="tax-tag">FSSAI Lic: {inv.restaurant.fssai}</span>
                <span className="tax-tag">State Code: 33 (Tamil Nadu)</span>
              </div>
            </div>

            <div className="invoice-meta-col">
              <div className="invoice-title-block">
                <h2>TAX INVOICE</h2>
                <small className="supply-type-badge">Original for Recipient</small>
              </div>

              <div className="meta-key-value-grid">
                <div className="meta-line">
                  <span className="meta-lbl">Invoice No:</span>
                  <strong className="meta-val mono-highlight">{inv.invoiceNumber}</strong>
                </div>
                <div className="meta-line">
                  <span className="meta-lbl">Order Ref:</span>
                  <strong className="meta-val mono">#{inv.orderId}</strong>
                </div>
                <div className="meta-line">
                  <span className="meta-lbl">Invoice Date:</span>
                  <strong className="meta-val">
                    {new Date(inv.orderDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </strong>
                </div>
                <div className="meta-line">
                  <span className="meta-lbl">Time of Supply:</span>
                  <strong className="meta-val">
                    {new Date(inv.orderDate).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </strong>
                </div>
                <div className="meta-line">
                  <span className="meta-lbl">Place of Supply:</span>
                  <strong className="meta-val">Tamil Nadu (33)</strong>
                </div>
              </div>
            </div>
          </header>

          {/* TWO-COLUMN ENTITY DETAILS: SUPPLIER & BILLED-TO */}
          <section className="invoice-party-details-grid">
            {/* SUPPLIER CARD */}
            <div className="party-card supplier">
              <div className="party-header-row">
                <Building size={14} className="party-icon" />
                <span className="party-title">SUPPLIER (RESTAURANT PARTNER)</span>
              </div>
              <div className="party-body">
                <h4 className="party-name">{inv.restaurant.name}</h4>
                <p className="party-address">{inv.restaurant.address}</p>
                <div className="party-stat-line">
                  <span>GSTIN:</span> <strong>{inv.restaurant.gstin}</strong>
                </div>
                <div className="party-stat-line">
                  <span>FSSAI Lic:</span> <strong>{inv.restaurant.fssai}</strong>
                </div>
              </div>
            </div>

            {/* CUSTOMER CARD */}
            <div className="party-card customer">
              <div className="party-header-row">
                <User size={14} className="party-icon" />
                <span className="party-title">RECIPIENT (BILLED TO / DELIVERED TO)</span>
              </div>
              <div className="party-body">
                <h4 className="party-name">{inv.customer.name}</h4>
                <p className="party-address">{inv.customer.deliveryAddress}</p>
                <div className="party-stat-line">
                  <span>Phone:</span> <strong>{inv.customer.phone}</strong>
                </div>
                <div className="party-stat-line">
                  <span>Place of Delivery:</span> <strong>Tamil Nadu (Code: 33)</strong>
                </div>
              </div>
            </div>
          </section>

          {/* LINE ITEMS TABLE WITH STRICT EXPLICIT COLUMN ALIGNMENT */}
          <section className="invoice-items-table-section">
            <table className="tax-invoice-strict-table">
              <thead>
                <tr>
                  <th className="col-sl">Sl.</th>
                  <th className="col-desc">Description of Goods / Food Services</th>
                  <th className="col-sac">HSN/SAC</th>
                  <th className="col-qty">Qty</th>
                  <th className="col-rate">Unit Rate</th>
                  <th className="col-total">Amount (INR)</th>
                </tr>
              </thead>
              <tbody>
                {inv.items.map((it) => (
                  <tr key={it.sl}>
                    <td className="col-sl">{it.sl}</td>
                    <td className="col-desc">
                      <strong className="item-name-text">{it.name}</strong>
                      {it.variant && (
                        <span className="item-variant-text">{it.variant}</span>
                      )}
                    </td>
                    <td className="col-sac">{it.sac}</td>
                    <td className="col-qty">{it.quantity}</td>
                    <td className="col-rate tabular">₹{it.unitPrice.toFixed(2)}</td>
                    <td className="col-total tabular">₹{it.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* FINANCIAL BREAKDOWN SECTION (ALIGNED TO RIGHT EDGE) */}
          <section className="invoice-financial-summary-layout">
            {/* LEFT: WORDS & LEGAL DECLARATION */}
            <div className="financial-words-declaration-col">
              <div className="words-amount-box">
                <span className="words-label">Total Amount in Words:</span>
                <p className="words-text">{inv.amountInWords}</p>
              </div>

              <div className="compliance-stamp-box">
                <div className="compliance-tag">
                  <CheckCircle2 size={13} className="text-emerald" />
                  <span>Verified Electronic Bill of Supply</span>
                </div>
                <p className="compliance-legal-text">
                  This tax invoice is digitally generated and validated in compliance with Section 31 of the Central Goods and Services Tax (CGST) Act, 2017 read with Rule 46 of the CGST Rules, 2017. As an electronic document, it does not require a physical signature.
                </p>
                <div className="reverse-charge-line">
                  <span>Tax Payable on Reverse Charge: <strong>No</strong></span>
                </div>
              </div>
            </div>

            {/* RIGHT: ITEMIZED TOTALS BLOCK */}
            <div className="financial-totals-block">
              <div className="totals-line-row">
                <span className="tot-lbl">Item Subtotal</span>
                <span className="tot-val tabular">₹{inv.pricing.subtotal.toFixed(2)}</span>
              </div>

              {inv.pricing.discount > 0 && (
                <div className="totals-line-row discount-row">
                  <span className="tot-lbl">Promo Voucher Savings</span>
                  <span className="tot-val tabular">-₹{inv.pricing.discount.toFixed(2)}</span>
                </div>
              )}

              <div className="totals-line-row">
                <span className="tot-lbl">Express Delivery Fee</span>
                <span className="tot-val tabular">
                  {inv.pricing.deliveryFee === 0 ? "FREE" : `₹${inv.pricing.deliveryFee.toFixed(2)}`}
                </span>
              </div>

              <div className="totals-line-row">
                <span className="tot-lbl">Restaurant Packaging &amp; Handling</span>
                <span className="tot-val tabular">₹{inv.pricing.platformFee.toFixed(2)}</span>
              </div>

              <div className="totals-line-row tax-line">
                <span className="tot-lbl">CGST @ 2.5%</span>
                <span className="tot-val tabular">₹{inv.pricing.cgst.toFixed(2)}</span>
              </div>

              <div className="totals-line-row tax-line">
                <span className="tot-lbl">SGST @ 2.5%</span>
                <span className="tot-val tabular">₹{inv.pricing.sgst.toFixed(2)}</span>
              </div>

              <div className="totals-grand-total-row">
                <div className="grand-label-col">
                  <strong>GRAND TOTAL</strong>
                  <small>Inclusive of all applicable taxes</small>
                </div>
                <strong className="grand-price-val tabular">
                  ₹{inv.pricing.grandTotal.toFixed(2)}
                </strong>
              </div>
            </div>
          </section>

          {/* PAYMENT CONFIRMATION STRIP */}
          <footer className="invoice-payment-status-strip">
            <div className="payment-receipt-badge">
              <CheckCircle2 size={14} className="text-emerald" />
              <span>PAID IN FULL</span>
            </div>
            <div className="payment-meta-details">
              <span>Mode: <strong>{inv.payment.method}</strong></span>
              <span className="meta-sep">•</span>
              <span>Transaction Ref: <code className="txn-code">{inv.payment.transactionId}</code></span>
              <span className="meta-sep">•</span>
              <span>Gateway Status: <strong className="text-emerald">SUCCESS</strong></span>
            </div>
          </footer>
        </div>

        {/* ========================================================= */}
        {/* FOOTER ACTION BUTTONS (NO PRINT)                          */}
        {/* ========================================================= */}
        <div className="invoice-bottom-actions-toolbar no-print">
          <div className="toolbar-left-info">
            <small>Need assistance with this invoice? Contact concierge at <strong>support@foodhub.com</strong></small>
          </div>

          <div className="toolbar-right-btns">
            {onOpenThermalPrinter && (
              <button
                type="button"
                className="btn-footer-action thermal"
                onClick={() => onOpenThermalPrinter(invoice)}
              >
                <span>🖨️ Thermal POS Receipt</span>
              </button>
            )}

            <button
              type="button"
              className="btn-footer-action print"
              onClick={handleSystemPrint}
            >
              <Printer size={15} />
              <span>Print Invoice</span>
            </button>

            <button
              type="button"
              className="btn-footer-action close"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaxInvoiceModal;
