import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Sign in | KrishiHaat" };

export default function Page() {
  return <AuthForm mode="login" />;
}
