import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import { signup, credentials, profileChanges } from "../src/lib/auth/form.ts";
import { createProtectedApi } from "../src/lib/api.ts";
import { afterLogin, routeDecision } from "../src/lib/auth/routes.ts";

test("guards apply to deep links, verification and guest-only pages", () => {
  assert.equal(routeDecision("/batches/123"), "allow");
  assert.equal(routeDecision("/dashboard/user/orders"), "login");
  assert.equal(routeDecision("/payment/success"), "login");
  for (const role of ["user", "operator", "admin"]) {
    assert.equal(routeDecision("/dashboard/" + role, role), "allow");
    assert.equal(routeDecision("/dashboard/profile", role), "allow");
    assert.equal(routeDecision("/register", role), "signed-in");
    assert.equal(routeDecision("/login", role), "signed-in");
  }
  assert.equal(routeDecision("/dashboard/admin/users", "operator"), "dashboard");
  assert.equal(routeDecision("/dashboard/operator/add-batch", "operator"), "dashboard");
  assert.equal(routeDecision("/dashboard/operator/add-batch", "operator", true), "allow");
  assert.equal(routeDecision("/payment/cancel", "admin"), "dashboard");
});

test("return targets preserve local filters and reject unsafe redirects", () => {
  const target = "/batches/123?kg=10#order";
  assert.equal(afterLogin(target, "user"), target);
  for (const unsafe of [null, "//example.com", "/\\example.com", "javascript:example", "/a/..//evil", "/login"]) {
    assert.equal(afterLogin(unsafe, "admin"), "/dashboard/admin");
  }
});

test("one token per session, single renewal, no retry on forbidden or missing session", async t => {
  let tokens = 0;
  let expired = 0;
  let requests = 0;
  const server = createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/api/auth/token") {
      tokens++;
      if (tokens > 2) res.statusCode = 401;
      return res.end(JSON.stringify({ token: "test" + tokens }));
    }
    requests++;
    if (req.url === "/api/forbidden") res.statusCode = 403;
    if (req.url === "/api/renew" && req.headers.authorization === "Bearer test1") res.statusCode = 401;
    res.end(JSON.stringify({ header: req.headers.authorization }));
  }).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const client = () => createProtectedApi(() => { expired++; }, base);
  const api = client();
  const pair = await Promise.all([api.get("/api/me"), api.get("/api/me")]);
  assert.deepEqual(pair.map(r => r.data.header), ["Bearer test1", "Bearer test1"]);
  assert.equal(tokens, 1);
  assert.equal((await api.get("/api/renew")).data.header, "Bearer test2");
  await assert.rejects(api.get("/api/forbidden"), { status: 403 });
  await assert.rejects(api.get("https://example.org/api/me"), /relative/);
  assert.equal(tokens, 2);
  assert.equal(expired, 0);
  await assert.rejects(client().get("/api/me"), { status: 401 });
  assert.equal(expired, 1);
  assert.equal(requests, 5);
});

test("signup validates buyer details, operator farm and password rules", () => {
  const buyer = {
    name: "Buyer", role: "user", email: "buyer@example.com",
    password: "Rice12", phone: "01700000000", district: "Dhaka",
  };
  assert.ok(signup.safeParse(buyer).success);
  for (const change of [{ role: "admin" }, { role: "operator" }, { name: " " },
    { phone: "123" }, { district: "" }, { password: "rice12" },
    { password: "RICE12" }, { password: "Ab" }]) {
    assert.equal(signup.safeParse({ ...buyer, ...change }).success, false);
  }
  assert.ok(signup.safeParse({ ...buyer, role: "operator", farmName: "Rice Farm" }).success);
  assert.ok(credentials.safeParse({ email: buyer.email, password: buyer.password }).success);
  assert.equal(credentials.safeParse({ email: "invalid", password: "" }).success, false);
});

test("buyer histories require a buyer session", () => {
  for (const path of ["/dashboard/user/orders", "/dashboard/user/payments"]) {
    assert.equal(routeDecision(path), "login");
    assert.equal(routeDecision(path, "user"), "allow");
    assert.equal(routeDecision(path, "operator"), "dashboard");
    assert.equal(routeDecision(path, "admin"), "dashboard");
  }
});

test("only admins can open All Batches", () => {
  const path = "/dashboard/admin/batches";
  assert.equal(routeDecision(path), "login");
  assert.equal(routeDecision(path, "admin"), "allow");
  assert.equal(routeDecision(path, "operator"), "dashboard");
  assert.equal(routeDecision(path, "user"), "dashboard");
});

test("transactions are restricted to admins", () => {
  const path = "/dashboard/admin/transactions";
  assert.equal(routeDecision(path), "login");
  assert.equal(routeDecision(path, "admin"), "allow");
  assert.equal(routeDecision(path, "user"), "dashboard");
  assert.equal(routeDecision(path, "operator"), "dashboard");
});

test("profile submits only changed editable fields for the signed-in role", () => {
  const data = new FormData();
  for (const [name, value] of Object.entries({
    name: " New Name ", role: "admin", email: "other@example.com", isVerified: "true",
    district: "Dhaka", phone: "01712345678", address: "", farmName: " River Farm ",
  })) data.set(name, value);
  for (const role of ["operator", "user", "admin"]) {
    const result = profileChanges({ name: "Old", district: "Dhaka", role, address: "Old address" }, data);
    assert.deepEqual(result.data, {
      name: "New Name", phone: "01712345678", address: "",
      ...(role === "operator" ? { farmName: "River Farm" } : {}),
    });
  }
});

test("profile allows unchanged optional contact fields and rejects invalid edits", () => {
  const account = { name: "Buyer" };
  const form = new FormData();
  form.set("phone", "");
  form.set("name", "Buyer");
  assert.deepEqual(profileChanges(account, form).data, {});
  form.set("phone", "123");
  assert.equal(profileChanges(account, form).success, false);
  form.set("phone", "");
  form.set("name", " ");
  assert.equal(profileChanges(account, form).success, false);
  form.set("name", "Farmer");
  form.set("farmName", " ");
  assert.equal(profileChanges({ ...account, role: "operator", farmName: "Farm" }, form).success, false);
});
