import { pathToFileURL } from "node:url";

export function deploymentOrigins(env) {
  const errors = [];
  function origin(name) {
    const value = env[name];
    const url = URL.parse(value);
    if (!url || url.protocol !== "https:" || url.origin !== value ||
        /^(localhost$|127\.|0\.0\.0\.0$|\[::1\]$)|\.localhost$/i.test(url.hostname)) {
      errors.push(name);
    }
    return value;
  }
  const site = origin("NEXT_PUBLIC_SITE_URL");
  const api = origin("NEXT_PUBLIC_API_URL");
  const auth = origin("NEXT_PUBLIC_AUTH_URL");
  if (errors.length) throw new Error("Expected HTTPS origins without paths or trailing slashes for " + errors.join(", "));
  if (auth !== api) throw new Error("Use the same Express origin for API and auth.");
  return { site, api };
}

export async function checkApi({ site, api }, request = fetch) {
  const response = await request(api + "/api/health/ready", {
    headers: { Origin: site }, redirect: "error", signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || (await response.json()).ready !== true) throw new Error("API or database is not ready.");
  if (response.headers.get("access-control-allow-origin") !== site ||
      response.headers.get("access-control-allow-credentials") !== "true") {
    throw new Error("Check CLIENT_URL and credentialed CORS on the server.");
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const origins = deploymentOrigins(process.env);
    if (process.argv.includes("--live")) await checkApi(origins);
    console.log("Deployment checks passed.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
