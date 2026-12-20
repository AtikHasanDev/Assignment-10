import test from "node:test";
import assert from "node:assert/strict";
import { latestAvailable, harvestDate } from "../src/lib/batches.ts";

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
