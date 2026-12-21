import test from "node:test";
import assert from "node:assert/strict";
import { inSeason, months } from "../src/lib/seasons.ts";

test("harvest ranges include both endpoints across the new year", () => {
  assert.deepEqual(months.filter(m => inSeason("December to February", m)), ["January", "February", "December"]);
  assert.deepEqual(months.filter(m => inSeason("May to June", m)), ["May", "June"]);
});

test("recognizes single months and year-round crops without guessing missing dates", () => {
  assert.equal(inSeason("July", "July"), true);
  assert.equal(inSeason("July", "June"), false);
  assert.equal(months.every(m => inSeason("Year-round", m)), true);
  assert.equal(inSeason("Seasonal catch", "April"), false);
});
