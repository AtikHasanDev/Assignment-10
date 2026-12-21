import test from "node:test";
import assert from "node:assert/strict";
import { revenueYear } from "../src/lib/dashboard.ts";

test("chart keeps years separate and fills gaps in calendar order", () => {
  const rows = revenueYear([
    { month: "2026-12", revenue: 200 },
    { month: "2025-01", revenue: 300 },
    { month: "2026-01", revenue: 12.75 },
  ], "2026");
  assert.equal(rows.length, 12);
  assert.deepEqual(rows[0], { month: "Jan", revenue: 12.75 });
  assert.deepEqual(rows[1], { month: "Feb", revenue: 0 });
  assert.deepEqual(rows[11], { month: "Dec", revenue: 200 });
});
