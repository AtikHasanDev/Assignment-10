import test from "node:test";
import assert from "node:assert/strict";
import { adminBatchPath, batchSales, batchActions, harvestInput, latestAvailable, harvestDate } from "../src/lib/batches.ts";

const batch = (_id, availableKg = 1, status = "open") => ({ _id, status, availableKg });

test("keeps the newest six distinct open harvests with stock across pages", async () => {
  const pages = [
    [batch(1, 0), batch(2), batch(3, 1, "cancelled"), batch(4)],
    [batch(4), batch(5), batch(6), batch(7), batch(8), batch(9)],
  ];
  const result = await latestAvailable(async page => ({ batches: pages[page - 1], totalPages: 3 }));
  assert.deepEqual(result.map(item => item._id), [2, 4, 5, 6, 7, 8]);
});

test("returns an empty list when all stock is gone", async () => {
  assert.deepEqual(await latestAvailable(async () => ({ batches: [batch(1, 0)], totalPages: 1 })), []);
});

test("shows the harvest date in Bangladesh", () => {
  assert.equal(harvestDate.format(new Date("2027-01-18T18:00:00Z")), "19 Jan 2027");
});

test("operator controls respect sales, transitions and final states", () => {
  const actions = (status, availableKg = 3) => batchActions({ status, totalKg: 10, availableKg });
  assert.deepEqual(actions("open"), { sold: 7, canEdit: true, canDelete: false, next: "dispatched" });
  assert.equal(actions("open", 10).canDelete, true);
  assert.deepEqual(actions("dispatched"), { sold: 7, canEdit: false, canDelete: false, next: "delivered" });
  for (const status of ["delivered", "cancelled"]) {
    assert.equal(actions(status).next, null);
    assert.equal(actions(status).canEdit, false);
  }
  assert.equal(actions("delivered").canDelete, false);
  assert.equal(actions("cancelled").canDelete, true);
});

test("operator edit date uses the Bangladesh harvest day", () => {
  assert.equal(harvestInput("2026-12-31T18:00:00.000Z"), "2027-01-01");
});

test("admin monitoring omits the filter for all batches and uses server status values", () => {
  assert.equal(adminBatchPath(""), "/api/admin/batches");
  for (const status of ["open", "dispatched", "delivered", "cancelled"]) {
    assert.equal(adminBatchPath(status), "/api/admin/batches?status=" + status);
  }
});

test("harvest progress reflects untouched, partially sold and sold-out stock", () => {
  for (const [availableKg, sold, percent] of [[200, 0, 0], [75, 125, 62.5], [0, 200, 100]]) {
    assert.deepEqual(batchSales({ totalKg: 200, availableKg }), { sold, percent });
  }
});
