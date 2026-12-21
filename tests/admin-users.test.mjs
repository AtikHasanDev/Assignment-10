import assert from "node:assert/strict";
import test from "node:test";
import { joinedDate, userListPath, verificationRequest } from "../src/lib/admin-users.ts";
import { routeDecision } from "../src/lib/auth/routes.ts";

test("Manage Users requires admin access and filters by API role", () => {
  const route = "/dashboard/admin/users";
  assert.equal(routeDecision(route), "login");
  assert.equal(routeDecision(route, "admin"), "allow");
  assert.equal(userListPath(""), "/api/admin/users");
  for (const role of ["user", "operator", "admin"]) {
    assert.equal(userListPath(role), "/api/admin/users?role=" + role);
    if (role !== "admin") assert.equal(routeDecision(route, role), "dashboard");
  }
});

test("verification targets only operators and sends an explicit boolean", () => {
  for (const role of ["admin", "user"]) assert.throws(() => verificationRequest({ role }));
  for (const isVerified of [undefined, true, false]) {
    assert.deepEqual(verificationRequest({ role: "operator", _id: "123", isVerified }), {
      url: "/api/admin/users/123/verify", data: { isVerified: !isVerified },
    });
  }
});

test("joined dates use Bangladesh time and handle missing values", () => {
  assert.equal(joinedDate("2026-12-31T18:00:00Z"), "1 Jan 2027");
  assert.equal(joinedDate(), "Unknown");
});
