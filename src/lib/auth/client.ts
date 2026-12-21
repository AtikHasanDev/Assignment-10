import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { apiUrl } from "@/lib/api";
import { afterLogin } from "./routes";

const optionalText = { type: "string", required: false } as const;

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_AUTH_URL || apiUrl,
  fetchOptions: { credentials: "include" },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: ["user", "operator", "admin"], required: false },
        isVerified: { type: "boolean", required: false, input: false },
        district: optionalText,
        phone: optionalText,
        address: optionalText,
        farmName: optionalText,
      },
    }),
  ],
});

type Registration = {
  name: string;
  email: string;
  password: string;
  district: string;
  phone: string;
} & ({ role: "user" } | { role: "operator"; farmName: string });

export function register(input: Registration) {
  return authClient.signUp.email(input);
}

export function login(email: string, password: string) {
  return authClient.signIn.email({ email, password });
}

export function loginWithGoogle(returnTo: string | null = null) {
  const destination = new URL(afterLogin(returnTo, "user"), window.location.origin);
  destination.searchParams.set("googleLogin", "complete");
  return authClient.signIn.social({
    provider: "google",
    callbackURL: destination.href,
    errorCallbackURL: new URL("/login?googleLogin=failed", window.location.origin).href,
  });
}
