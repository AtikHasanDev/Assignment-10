import test from "node:test";
import assert from "node:assert/strict";
import { marketplaceHref, marketplaceQuery } from "../src/lib/marketplace.ts";

test("marketplace links preserve filters, encode category names and reset pages", () => {
  const params = new URLSearchParams({
    category: "Rice & Grain", district: "Dinajpur", search: " Chinigura Rice ", sort: "price-asc", page: "3",
  });
  const filters = marketplaceQuery(params);
  const first = marketplaceHref(filters);
  assert.equal(first, "/batches?search=Chinigura+Rice&category=Rice+%26+Grain&district=Dinajpur&sort=price-asc");
  assert.equal(marketplaceHref(filters, 2), first + "&page=2");
});

test("invalid pages and sorts fall back to the first page of newest batches", () => {
  for (const page of ["-1", "0", "1.5", "invalid", "1e30"]) {
    const filters = marketplaceQuery(new URLSearchParams({ page, sort: "unknown" }));
    assert.equal(filters.page, 1);
    assert.equal(filters.sort, "newest");
    assert.equal(marketplaceHref(filters), "/batches");
  }
});
