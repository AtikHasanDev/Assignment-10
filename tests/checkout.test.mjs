import test from "node:test";
import assert from "node:assert/strict";
import { refundMessage, transactionSummary, paymentHistory, checkoutDestination, checkoutError, paymentOutcome, transactionId } from "../src/lib/checkout.ts";

test("checkout only redirects to sandbox with the reviewed amount", () => {
  const redirect = (GatewayPageURL, totalAmount = 120) => checkoutDestination({ GatewayPageURL, totalAmount }, 120);
  const url = "https://sandbox.sslcommerz.com/checkout";
  assert.equal(redirect(url), url);
  assert.throws(() => redirect(url, 121));
  for (const bad of ["http://sandbox.sslcommerz.com", url.replace(".com", ".com.example.org"),
    "https://user@sandbox.sslcommerz.com", "javascript:alert(1)", "blob:https://sandbox.sslcommerz.com/test"]) {
    assert.throws(() => redirect(bad));
  }
});

test("the URL cannot claim success or override the server payment status", () => {
  const failed = { status: "failed", paymentStatus: "unpaid" };
  assert.equal(paymentOutcome(failed, "success"), "fail");
  assert.equal(paymentOutcome(failed, "cancel"), "cancel");
  assert.equal(paymentOutcome({ status: "pending", paymentStatus: "unpaid" }, "success"), "pending");
  assert.equal(paymentOutcome({ status: "confirmed", paymentStatus: "paid" }, "fail"), "paid");
  assert.equal(paymentOutcome({ status: "cancelled", paymentStatus: "refund_pending" }, "success"), "refund");
});

test("order lookups require server-format IDs and missing configuration is explained", () => {
  assert.ok(transactionId.test("ab".repeat(14)));
  assert.ok(!transactionId.test("../orders"));
  assert.match(checkoutError(503), /not configured/);
  assert.match(checkoutError(409), /no longer available/);
});

test("payment history matches transactions, preserves attempts and tolerates missing orders", () => {
  const records = [
    { tranId: "a", status: "VALID" },
    { tranId: "b", status: "FAILED" },
    { tranId: "a", status: "CANCELLED" },
  ];
  const orders = [
    { tranId: "other", batchTitle: "Rice" },
    { tranId: "a", batchTitle: "Mango", paymentStatus: "refund_pending" },
  ];
  const history = paymentHistory(records, orders);
  assert.deepEqual(history.map(row => row.batchTitle), ["Mango", undefined, "Mango"]);
  assert.deepEqual(history.map(row => row.refundPending), [true, false, false]);
  assert.equal(paymentHistory(records).length, 3);
});

test("transaction filters preserve all-time valid revenue and distinct attempts", () => {
  const payments = [
    { tranId: "a", status: "VALID", amount: 0.1 },
    { tranId: "a", status: "FAILED", amount: 0.1 },
    { tranId: "b", status: "CANCELLED", amount: 100 },
    { tranId: "c", status: "VALID", amount: 0.2 },
  ];
  for (const status of ["", "VALID", "FAILED", "CANCELLED"]) {
    const summary = transactionSummary(payments, status);
    assert.equal(summary.totalRevenue, 0.3);
    assert.deepEqual(summary.rows, payments.filter(row => !status || row.status === status));
  }
  assert.deepEqual(transactionSummary([], ""), { totalRevenue: 0, rows: [] });
  assert.deepEqual(transactionSummary([payments[1]], "VALID"), { totalRevenue: 0, rows: [] });
});

test("payment messages distinguish sold-out refunds from other cancellations", () => {
  assert.match(refundMessage("sold_out"), /sold out.*refund pending/i);
  assert.match(refundMessage("insufficient_stock"), /not enough stock/i);
  assert.match(refundMessage("unavailable"), /unavailable/i);
  assert.doesNotMatch(refundMessage(undefined), /sold out/i);
  const failed = { status: "failed", paymentStatus: "unpaid" };
  assert.equal(paymentOutcome({ ...failed, paymentIssue: "cancelled" }, "success"), "cancel");
  assert.equal(paymentOutcome({ ...failed, paymentIssue: "failed" }, "cancel"), "fail");
  const refund = { status: "cancelled", paymentStatus: "refund_pending", paymentIssue: "sold_out" };
  for (const path of ["success", "fail", "cancel"]) assert.equal(paymentOutcome(refund, path), "refund");
});
