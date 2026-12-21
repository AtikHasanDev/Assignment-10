import test from "node:test";
import assert from "node:assert/strict";
import { batchSchema, batchFields, earliestHarvest } from "../src/lib/batch-form.ts";
import { photoError } from "../src/lib/photo.ts";

test("earliest harvest advances at Bangladesh midnight", () => {
  assert.equal(earliestHarvest(Date.parse("2026-12-31T17:59:59Z")), "2027-01-01");
  assert.equal(earliestHarvest(Date.parse("2026-12-31T18:00:00Z")), "2027-01-02");
});

test("batch form validates quantities, prices and dates and excludes ownership fields", () => {
  const input = {
    cropId: "a".repeat(24), title: " Mango ", description: "Fresh mangoes", district: "Dhaka",
    harvestDate: earliestHarvest(), totalKg: "5", minOrderKg: "5", pricePerKg: "120.50", deliveryCharge: "10",
  };
  const edit = batchSchema("2020-01-01");
  assert.ok(edit.safeParse({ ...input, harvestDate: "2020-01-01" }).success);
  assert.equal(edit.safeParse({ ...input, harvestDate: "2020-01-02" }).success, false);
  const output = batchFields.parse({ ...input, operatorEmail: "other", status: "open" });
  assert.equal(output.title, "Mango");
  assert.equal(output.pricePerKg, 120.5);
  assert.equal(output.operatorEmail, undefined);
  assert.equal(output.status, undefined);
  for (const change of [{ title: " " }, { cropId: "" }, { totalKg: "5.1" }, { minOrderKg: "6" },
    { pricePerKg: "1.004" }, { deliveryCharge: "0" }, { harvestDate: "2000-02-01" }]) {
    assert.equal(batchFields.safeParse({ ...input, ...change }).success, false);
  }
});

test("photo size and type are checked before upload", () => {
  const size = 5 * 1024 * 1024;
  assert.equal(photoError({ type: "image/webp", size }), undefined);
  assert.ok(photoError({ type: "image/jpeg", size: size + 1 }));
  assert.ok(photoError({ type: "image/svg+xml", size: 20 }));
});
