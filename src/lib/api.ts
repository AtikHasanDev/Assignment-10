import axios from "axios";

export const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
// Hosted auth requests stay first-party via the Next.js rewrite, including token refresh.
const site = process.env.NEXT_PUBLIC_SITE_URL;
export const authUrl = site?.startsWith("https://") ? site : process.env.NEXT_PUBLIC_AUTH_URL || apiUrl;
export const publicApi = axios.create({ baseURL: apiUrl, timeout: 15000 });

export function createProtectedApi(onExpired: () => void, baseURL = apiUrl) {
  const options = { baseURL, withCredentials: true, timeout: 15000 };
  const session = axios.create({ ...options, baseURL: baseURL === apiUrl ? authUrl : baseURL });
  const api = axios.create(options);
  let cached: { value: string; refreshAt: number } | undefined;
  let pending: Promise<string> | undefined;

  function token() {
    if (cached && cached.refreshAt > Date.now()) return Promise.resolve(cached.value);
    pending ??= session.get<{ token: string }>("/api/auth/token")
      .then(({ data }) => {
        // Renew a minute before the API's 15-minute token expires.
        cached = { value: data.token, refreshAt: Date.now() + 14 * 60_000 };
        return data.token;
      })
      .catch(error => {
        if (axios.isAxiosError(error) && error.response?.status === 401) onExpired();
        throw error;
      })
      .finally(() => { pending = undefined; });
    return pending;
  }

  api.interceptors.request.use(async config => {
    if (config.baseURL !== baseURL || !config.url?.startsWith("/api/") ||
        new URL(config.url, baseURL).origin !== new URL(baseURL).origin) {
      throw new Error("Protected requests require a relative /api/ path");
    }
    config.headers.set("Authorization", "Bearer " + await token());
    return config;
  });

  api.interceptors.response.use(undefined, async error => {
    const config = error.config;
    if (error.response?.status !== 401 || !config || config.baseURL !== baseURL ||
        config.url === "/api/auth/token") throw error;
    if (config.retried) {
      onExpired();
      throw error;
    }
    if (config.headers.get("Authorization") === "Bearer " + cached?.value) cached = undefined;
    config.retried = true;
    return api.request(config);
  });
  return api;
}
