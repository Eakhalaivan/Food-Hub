/**
 * Pure calculation and data normalization functions for FoodHub POS Thermal Printer Receipts.
 */

export const DEFAULT_RECEIPT_ITEMS = [
  { name: "Royal Dum Handi Biryani", quantity: 1, unitPrice: 280, total: 280 },
  { name: "Garlic Butter Naan (2 pcs)", quantity: 2, unitPrice: 60, total: 120 },
  { name: "Gulab Jamun with Rabri", quantity: 1, unitPrice: 95, total: 95 },
];

/**
 * Normalizes raw order payload into sanitized, formatted thermal receipt data.
 * Guarantees zero NaN values and ensures grandTotal is always accurately populated.
 *
 * @param {Object} order - Raw order object from state, backend, or tracking.
 * @returns {Object} Normalized receipt payload.
 */
export function normalizeReceiptData(order) {
  const invNumber =
    order?.invoiceNumber ||
    (order?.id ? `INV-2026-${order.id}` : `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`);

  const orderDate = order?.createdAt || order?.orderDate || new Date().toISOString();
  let formattedDate;
  try {
    formattedDate = new Date(orderDate).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    formattedDate = new Date().toLocaleString();
  }

  const restaurantName =
    order?.restaurant?.name || order?.restaurant_name || "FoodHub Gourmet Kitchen";
  const restaurantAddress =
    order?.restaurant?.address || order?.restaurant_address || "Anna Nagar West, Chennai, TN";

  const customerName =
    order?.customer?.name ||
    order?.customer_name ||
    `${order?.first_name || ""} ${order?.last_name || ""}`.trim() ||
    "Valued Diner";

  const deliveryAddress =
    order?.customer?.deliveryAddress ||
    order?.delivery_address ||
    order?.address ||
    "Indiranagar, Chennai, Tamil Nadu";

  const rawItems = order?.items || order?.orderItems || DEFAULT_RECEIPT_ITEMS;

  const items = (Array.isArray(rawItems) && rawItems.length > 0 ? rawItems : DEFAULT_RECEIPT_ITEMS).map((it) => {
    const qty = Number(it?.quantity || it?.qty || 1);
    const rate = Number(it?.unitPrice ?? it?.price ?? it?.rate ?? 0);
    const total = Number(it?.total ?? (rate * qty));
    return {
      name: it?.name || "Specialty Dish",
      quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
      unitPrice: Number.isFinite(rate) ? rate : 0,
      total: Number.isFinite(total) ? total : 0,
    };
  });

  const rawSubtotal = Number(
    order?.pricing?.subtotal ??
    order?.subtotal ??
    order?.billing?.itemTotal ??
    items.reduce((s, it) => s + it.total, 0)
  );
  const subtotal = Number.isFinite(rawSubtotal) && rawSubtotal >= 0 ? rawSubtotal : 0;

  const rawDiscount = Number(
    order?.pricing?.discount ??
    order?.discount ??
    order?.billing?.discount ??
    0
  );
  const discount = Number.isFinite(rawDiscount) && rawDiscount >= 0 ? rawDiscount : 0;

  const rawDeliveryFee = Number(
    order?.pricing?.deliveryFee ??
    order?.delivery_fee ??
    order?.billing?.deliveryFee ??
    (subtotal >= 500 ? 0 : 40)
  );
  const deliveryFee = Number.isFinite(rawDeliveryFee) && rawDeliveryFee >= 0 ? rawDeliveryFee : 0;

  const rawGst = Number(
    order?.pricing?.totalTax ??
    order?.tax ??
    order?.billing?.taxGST ??
    (subtotal * 0.05).toFixed(2)
  );
  const gst = Number.isFinite(rawGst) && rawGst >= 0 ? rawGst : Number((subtotal * 0.05).toFixed(2));

  const computedTotal = subtotal - discount + deliveryFee + gst;
  const rawGrandTotal =
    order?.pricing?.grandTotal ??
    order?.total_amount ??
    order?.billing?.grandTotal ??
    order?.amount;

  const parsedGrandTotal = Number(rawGrandTotal);
  const grandTotal =
    Number.isFinite(parsedGrandTotal) && parsedGrandTotal > 0
      ? parsedGrandTotal
      : computedTotal;

  const paymentMethod =
    order?.payment?.method ||
    order?.payment_method ||
    "UPI / Online Gateway";

  const txnId =
    order?.payment?.transactionId ||
    order?.transaction_id ||
    `TXN-FH-${order?.id || Math.floor(100000 + Math.random() * 900000)}`;

  return {
    invNumber,
    orderDate,
    formattedDate,
    restaurantName,
    restaurantAddress,
    customerName,
    deliveryAddress,
    items,
    subtotal,
    discount,
    deliveryFee,
    gst,
    grandTotal,
    paymentMethod,
    txnId,
  };
}
