import test from "node:test";
import assert from "node:assert/strict";
import { paymentHistory, checkoutDestination, checkoutError, paymentOutcome, transactionId } from "../src/lib/checkout.ts";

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
