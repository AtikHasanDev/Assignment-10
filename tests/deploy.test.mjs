import assert from "node:assert/strict";
import test from "node:test";
import { checkApi, deploymentOrigins } from "../scripts/check-deploy.mjs";

const site = "https://shop.example.com";
const api = "https://api.example.com";
const env = { NEXT_PUBLIC_SITE_URL: site, NEXT_PUBLIC_API_URL: api, NEXT_PUBLIC_AUTH_URL: api };

test("deployment requires public origins and a common API and auth host", () => {
  assert.deepEqual(deploymentOrigins(env), { site, api });
  for (const invalid of [undefined, "http://localhost:3000", "https://127.0.0.1", site + "/", site + "/api"]) {
    assert.throws(() => deploymentOrigins({ ...env, NEXT_PUBLIC_SITE_URL: invalid }), /NEXT_PUBLIC_SITE_URL/);
  }
  assert.throws(() => deploymentOrigins({ ...env, NEXT_PUBLIC_AUTH_URL: site }), /Express/);
});

test("live checks enforce readiness and credentialed CORS", async () => {
  const probe = (ready, origin, credentials) => checkApi({ site, api }, async (url, options) => {
    assert.equal(url, api + "/api/health/ready");
    assert.equal(options.headers.Origin, site);
    return Response.json({ ready }, { headers: {
      "access-control-allow-origin": origin, "access-control-allow-credentials": credentials,
    } });
  });
  await probe(true, site, "true");
  await assert.rejects(probe(false, site, "true"), /ready/);
  await assert.rejects(probe(true, "*", "true"), /CORS/);
  await assert.rejects(probe(true, site, "false"), /CORS/);
});
