import test from "node:test";
import assert from "node:assert/strict";
import { quote, unavailableReason } from "../src/lib/preorder.ts";
import { afterLogin } from "../src/lib/auth/routes.ts";

const batch = {
  minOrderKg: 2, availableKg: 10, status: "open", pricePerKg: 20.1,
  deliveryCharge: 90.2, harvestDate: "2027-01-18T18:00:00Z",
};
const cutoff = Date.parse(batch.harvestDate);

test("whole kilograms only, inclusive bounds and delivery added once", () => {
  for (const value of ["", "1", "2.5", "11", "-3", "1e1"]) assert.equal(quote(batch, value), null);
  assert.deepEqual(quote(batch, "2"), { kg: 2, subtotal: 40.2, total: 130.4 });
  assert.equal(quote(batch, "10").total, 291.2);
});

test("guest and buyer eligibility, blocked roles and login return path", () => {
  for (const role of [undefined, "user"]) assert.equal(unavailableReason(batch, role, cutoff - 1), "");
  for (const role of ["admin", "operator"]) assert.match(unavailableReason(batch, role, 0), /Only buyers/);
  const path = "/batches/6b100000cafe000300000023?kg=5";
  assert.equal(afterLogin(path, "user"), path);
});

test("closed, sold out, below minimum and harvested batches cannot be ordered", () => {
  assert.match(unavailableReason(batch, "user", cutoff), /harvest date/);
  assert.match(unavailableReason({ ...batch, status: "cancelled" }, "user", 0), /closed/);
  assert.match(unavailableReason({ ...batch, availableKg: 0 }, "user", 0), /Sold out/);
  assert.match(unavailableReason({ ...batch, availableKg: 1 }, "user", 0), /minimum/);
});
