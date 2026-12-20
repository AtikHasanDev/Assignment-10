export type Role = "user" | "operator" | "admin";

export function dashboard(role: Role) {
  return "/dashboard/" + role;
}

export function afterLogin(target: string | null, role: Role) {
  const fallback = dashboard(role);
  if (!target?.startsWith("/") || /^\/[/\\]/.test(target) || /[\r\n\t]/.test(target)) return fallback;
  const url = new URL(target, "https://local.invalid");
  if (url.pathname.startsWith("//") || /^\/(login|register)(\/|$)/.test(url.pathname)) return fallback;
  return url.pathname + url.search + url.hash;
}

export function routeDecision(path: string, role?: Role, verified = false) {
  const [, area, section, action] = path.split("/");
  if (area === "login" || area === "register") return role ? "signed-in" : "allow";
  if (area !== "dashboard" && area !== "payment") return "allow";
  if (!role) return "login";
  if (area === "payment") return role === "user" ? "allow" : "dashboard";
  if (section === "profile") return "allow";
  if (section !== role) return "dashboard";
  if (role === "operator" && action === "add-batch" && !verified) return "dashboard";
  return "allow";
}
