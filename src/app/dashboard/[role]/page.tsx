"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

export default function Dashboard() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 p-6">
      <p className="font-semibold text-primary">
        {user.role === "operator" ? "Operator" : user.role === "admin" ? "Admin" : "Buyer"} dashboard
      </p>
      <h1 className="text-4xl">Welcome, {user.name}</h1>
      {user.role === "operator" && !user.isVerified && (
        <p className="rounded-lg bg-amber-100 p-4">
          Your account is waiting for admin verification. You can create batches after you are verified.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {(!user.role || user.role === "user") && <Button asChild><Link href="/dashboard/user/orders">My Orders</Link></Button>}
        <Button asChild><Link href="/">Back to home</Link></Button>
        <Button variant="outline" onClick={logout}>Sign out</Button>
      </div>
    </main>
  );
}
