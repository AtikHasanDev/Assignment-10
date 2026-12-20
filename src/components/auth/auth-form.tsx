"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle, ShoppingBasket, Tractor } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { publicApi } from "@/lib/api";
import { login, loginWithGoogle, register } from "@/lib/auth/client";
import { credentials, signup } from "@/lib/auth/form";
import { toast } from "sonner";

type Fields = z.infer<typeof signup>;
const control = "h-11 w-full min-w-0 rounded-lg border border-stone-300 bg-white px-3 text-base font-normal outline-none placeholder:text-stone-400 focus:border-primary focus:ring-2 focus:ring-primary/15 aria-invalid:border-destructive";

function Field({ label, error, id, children }: {
  label: string; error?: string; id: string; children: React.ReactNode;
}) {
  return (
    <div className="grid min-w-0 gap-1.5 text-sm">
      <label className="font-semibold" htmlFor={id}>{label}</label>
      {children}
      {error && <p id={id + "-error"} role="alert" className="text-destructive">{error}</p>}
    </div>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const joining = mode === "register";
  const params = useSearchParams();
  const returnTo = params.get("returnTo");
  const suffix = returnTo ? "?returnTo=" + encodeURIComponent(returnTo) : "";
  const [visible, setVisible] = useState(false);
  const [google, setGoogle] = useState(false);
  const districts = useQuery({
    queryKey: ["districts"], enabled: joining, staleTime: Infinity,
    queryFn: async () => (await publicApi.get<string[]>("/api/districts")).data,
  });
  const { register: bind, handleSubmit, control: formControl, formState: { errors, isSubmitting } } = useForm<Fields>({
    defaultValues: { role: "user", name: "", district: "", phone: "" },
    resolver: zodResolver(joining ? signup : credentials.extend({
      name: z.string(), district: z.string(), phone: z.string(), role: z.enum(["user", "operator"]),
    })),
  });
  const operator = useWatch({ control: formControl, name: "role" }) === "operator";
  const busy = isSubmitting || google;
  function input(name: keyof Fields) {
    return { ...bind(name), id: name, "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? name + "-error" : undefined };
  }

  const submit = handleSubmit(async data => {
    try {
      const { email, password, name, phone, district } = data;
      const common = { email, password, name, phone, district };
      const result = joining
        ? await register(data.role === "operator"
          ? { ...common, role: "operator", farmName: data.farmName! }
          : { ...common, role: "user" })
        : await login(email, password);
      if (result.error) {
        toast.error(result.error.status === 401 ? "Incorrect email or password." :
          result.error.message || "Please try again.");
        return;
      }
      toast.success(joining ? "Account created" : "Welcome back!");
      // The session provider redirects once Better Auth refreshes the user.
    } catch {
      toast.error("Couldn’t reach KrishiHaat. Please try again.");
    }
  });

  async function googleLogin() {
    setGoogle(true);
    try {
      const result = await loginWithGoogle(returnTo);
      if (result.error) throw result.error;
    } catch {
      setGoogle(false);
      toast.error("Google sign-in is unavailable. Please try again.");
    }
  }

  return (
    <div className="w-full max-w-md">
      <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">
        {joining ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {joining ? "Choose how you’ll use KrishiHaat." : "Sign in to your KrishiHaat account."}
      </p>
      {!joining && <>
        <Button variant="outline" className="mt-7 w-full border-stone-300" onClick={googleLogin} disabled={busy}>
          {google ? <LoaderCircle className="animate-spin" /> :
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285f4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.8c2.3-2.1 3.6-5.2 3.6-8.9Z"/>
              <path fill="#34a853" d="M12 24c3.2 0 5.9-1 7.9-2.8l-3.8-3a7.2 7.2 0 0 1-10.9-3.9h-4v3A12 12 0 0 0 12 24Z"/>
              <path fill="#fbbc05" d="M5.2 14.3a7 7 0 0 1 0-4.6v-3h-4a12 12 0 0 0 0 10.6Z"/>
              <path fill="#ea4335" d="M12 4.7c1.8 0 3.4.6 4.6 1.8L20 3.2A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.2 6.7l4 3a7.2 7.2 0 0 1 6.8-5Z"/>
            </svg>}
          Continue with Google
        </Button>
        <div className="my-5 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex-1 border-t" />or sign in with email<span className="flex-1 border-t" />
        </div>
      </>}
      <form noValidate onSubmit={submit} className="grid gap-4">
        {joining && <>
          <fieldset className="mt-2 grid grid-cols-2 gap-3">
            <legend className="sr-only">Account type</legend>
            {(["user", "operator"] as const).map(role => {
              const Icon = role === "user" ? ShoppingBasket : Tractor;
              return (
                <label key={role} className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border bg-white p-3 text-sm font-semibold has-checked:border-primary has-checked:bg-secondary has-checked:text-primary has-focus-visible:ring-2">
                  <input type="radio" {...bind("role")} value={role} className="sr-only" />
                  <Icon size={20} aria-hidden />{role === "user" ? "Buyer" : "Operator"}
                </label>
              );
            })}
          </fieldset>
          {operator && <Field id="farmName" label="Farm or group name" error={errors.farmName?.message}>
            <input {...input("farmName")} className={control} autoComplete="organization" placeholder="Your farm name" />
          </Field>}
          <Field id="name" label="Full name" error={errors.name?.message}>
            <input {...input("name")} className={control} autoComplete="name" placeholder="Your full name" />
          </Field>
        </>}
        <Field id="email" label="Email address" error={errors.email?.message}>
          <input {...input("email")} type="email" autoComplete="email" placeholder="you@example.com" className={control} />
        </Field>
        {joining && <div className="grid gap-4 sm:grid-cols-2">
          <Field id="phone" label="Phone number" error={errors.phone?.message}>
            <input {...input("phone")} type="tel" autoComplete="tel" className={control} placeholder="017XXXXXXXX" />
          </Field>
          <Field id="district" label="District" error={errors.district?.message}>
            <select {...input("district")} className={control} disabled={!districts.data}>
              <option value="">{districts.isPending ? "Loading…" : "Select district"}</option>
              {districts.data?.map(d => <option key={d}>{d}</option>)}
            </select>
            {districts.isError && <button type="button" className="text-destructive underline" onClick={() => districts.refetch()}>Retry loading districts</button>}
          </Field>
        </div>}
        <Field id="password" label="Password" error={errors.password?.message}>
          <div className="relative">
            <input {...input("password")} type={visible ? "text" : "password"} className={control + " pr-12"}
              autoComplete={joining ? "new-password" : "current-password"} placeholder={joining ? "Create a password" : "Enter your password"} />
            <button type="button" aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground">
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {joining && !errors.password && <p className="text-xs text-muted-foreground">At least 6 characters with uppercase and lowercase letters.</p>}
        </Field>
        <Button type="submit" className="mt-2 h-12" disabled={busy || (joining && !districts.data)}>
          {joining ? "Create account" : "Sign in"}
          {isSubmitting ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {joining ? "Already have an account?" : "New to KrishiHaat?"}{" "}
        <Link className="font-bold text-primary underline-offset-4 hover:underline" href={(joining ? "/login" : "/register") + suffix}>
          {joining ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
