import assert from "node:assert/strict";
import test from "node:test";
import { cropFields, cropRequest } from "../src/lib/crops.ts";
import { routeDecision } from "../src/lib/auth/routes.ts";

const crop = {
  _id: "123", name: "Summer Mango", category: "Fruit", season: "May to July",
  image: "https://example.com/mango.jpg", description: "Fresh mangoes", isActive: true,
};

test("crop management is restricted to admins", () => {
  const url = "/dashboard/admin/crops";
  assert.equal(routeDecision(url), "login");
  assert.equal(routeDecision(url, "user"), "dashboard");
  assert.equal(routeDecision(url, "operator"), "dashboard");
  assert.equal(routeDecision(url, "admin"), "allow");
});

test("crop forms normalize names and reject blank fields and invalid image URLs", () => {
  const values = cropFields.parse({ ...crop, name: " Summer   Mango " });
  assert.equal(values.name, crop.name);
  assert.equal(values._id, undefined);
  for (const fields of [{ name: " " }, { season: " " }, { description: " " }, { image: "file:///test.jpg" }]) {
    assert.equal(cropFields.safeParse({ ...crop, ...fields }).success, false);
  }
});

test("crop mutations target the correct routes and toggles change only status", () => {
  const values = cropFields.parse(crop);
  const url = "/api/crops/123";
  assert.deepEqual(cropRequest({ type: "create", values }), { method: "post", url: "/api/crops", data: values });
  assert.deepEqual(cropRequest({ type: "edit", crop, values }), { method: "patch", url, data: values });
  for (const isActive of [true, false]) {
    assert.deepEqual(cropRequest({ type: "toggle", crop: { ...crop, isActive } }),
      { method: "patch", url, data: { isActive: !isActive } });
  }
  assert.deepEqual(cropRequest({ type: "delete", crop }), { method: "delete", url });
});
