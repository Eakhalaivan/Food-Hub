import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizeReceiptData } from "../receiptCalculations.js";

describe("Receipt Calculations & Normalization", () => {
  it("correctly calculates grand total when order has item total, delivery fee, and tax", () => {
    // Exact scenario from user's screenshot: 1 item at 14.00, delivery 40.00, GST 0.70 => Total 54.70
    const mockOrder = {
      id: "44",
      restaurant_name: "FoodHub Gourmet Kitchen",
      items: [{ name: "Specialty Dish", quantity: 1, unitPrice: 14.0, total: 14.0 }],
      pricing: {
        subtotal: 14.0,
        discount: 0,
        deliveryFee: 40.0,
        totalTax: 0.7,
        grandTotal: 54.7,
      },
    };

    const receipt = normalizeReceiptData(mockOrder);

    assert.equal(receipt.invNumber, "INV-2026-44");
    assert.equal(receipt.subtotal, 14.0);
    assert.equal(receipt.deliveryFee, 40.0);
    assert.equal(receipt.gst, 0.7);
    assert.equal(receipt.grandTotal, 54.7);
    assert.equal(receipt.grandTotal.toFixed(2), "54.70");
    assert.equal(receipt.items.length, 1);
    assert.equal(receipt.items[0].total.toFixed(2), "14.00");
  });

  it("handles missing grandTotal by computing subtotal - discount + delivery + gst", () => {
    const mockOrder = {
      id: "102",
      items: [
        { name: "Biryani", quantity: 2, price: 150 }, // 300
      ],
      discount: 50,
    };

    const receipt = normalizeReceiptData(mockOrder);

    assert.equal(receipt.subtotal, 300);
    assert.equal(receipt.discount, 50);
    // Subtotal < 500, so delivery fee defaults to 40
    assert.equal(receipt.deliveryFee, 40);
    // GST = 300 * 0.05 = 15
    assert.equal(receipt.gst, 15);
    // grandTotal = 300 - 50 + 40 + 15 = 305
    assert.equal(receipt.grandTotal, 305);
    assert.equal(receipt.grandTotal.toFixed(2), "305.00");
  });

  it("safely handles null/undefined order without crashing or yielding NaN", () => {
    const receipt = normalizeReceiptData(null);

    assert.ok(receipt.invNumber.startsWith("INV-2026-"));
    assert.ok(Number.isFinite(receipt.subtotal));
    assert.ok(Number.isFinite(receipt.discount));
    assert.ok(Number.isFinite(receipt.deliveryFee));
    assert.ok(Number.isFinite(receipt.gst));
    assert.ok(Number.isFinite(receipt.grandTotal));
    assert.ok(!isNaN(receipt.grandTotal));
    assert.doesNotThrow(() => receipt.grandTotal.toFixed(2));
  });

  it("handles empty items array gracefully by falling back to default preview items", () => {
    const receipt = normalizeReceiptData({ id: "999", items: [] });
    assert.ok(receipt.items.length > 0);
    assert.ok(receipt.grandTotal > 0);
  });

  it("handles string numbers in pricing and computes valid numbers", () => {
    const mockOrder = {
      id: "88",
      subtotal: "200.50",
      discount: "20.50",
      delivery_fee: "30",
      tax: "10",
      total_amount: "220.00",
    };

    const receipt = normalizeReceiptData(mockOrder);
    assert.equal(receipt.subtotal, 200.5);
    assert.equal(receipt.discount, 20.5);
    assert.equal(receipt.deliveryFee, 30);
    assert.equal(receipt.gst, 10);
    assert.equal(receipt.grandTotal, 220.0);
    assert.equal(receipt.grandTotal.toFixed(2), "220.00");
  });
});
