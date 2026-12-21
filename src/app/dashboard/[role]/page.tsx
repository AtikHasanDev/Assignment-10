"use client";

import { OverviewStats } from "@/components/dashboard/overview-stats";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;
  const buyer = !user.role || user.role === "user";
  return (
    <>
      <h1 className="text-3xl text-primary">Overview</h1>
      <section className="mt-6 space-y-5 rounded-2xl bg-secondary p-6 sm:p-9">
        <h2 className="text-2xl wrap-anywhere">Welcome, {user.name}</h2>
        {user.role === "operator" && !user.isVerified && (
          <p role="status" className="rounded-xl bg-amber-100 p-4 text-amber-950">
            Your account is waiting for admin verification. You can create batches after you are verified.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {buyer && <Button asChild><Link href="/dashboard/user/orders">My Orders <ArrowRight aria-hidden /></Link></Button>}
          <Button asChild variant={buyer ? "outline" : "default"}>
            <Link href={buyer ? "/batches" : "/dashboard/profile"}>{buyer ? "Browse harvests" : "View profile"}</Link>
          </Button>
        </div>
      </section>
      <OverviewStats role={user.role ?? "user"} email={user.email} />
    </>
  );
}
