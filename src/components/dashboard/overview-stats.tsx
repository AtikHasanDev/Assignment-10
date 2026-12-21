"use client";
import { Skeleton } from "@/components/ui/skeleton";

import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { Users, Tractor, Package, Wallet, Scale, Sprout, Truck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { bdt, type Revenue } from "@/lib/dashboard";
import type { Role } from "@/lib/auth/routes";

const RevenueChart = dynamic(() => import("./revenue-chart"), {
  loading: () => <p role="status" className="mt-6">Loading revenue chart…</p>,
});

type Buyer = { totalOrders: number; activeOrders: number; totalKgPurchased: number; totalSpent: number };
type Operator = { totalBatches: number; openBatches: number; totalKgSold: number; totalRevenue: number };
type Admin = {
  totalUsers: number; totalOperators: number; pendingOperators: number;
  totalBatches: number; totalRevenue: number; monthlyRevenue: Revenue[];
};
type Metric = [string, number | string, LucideIcon, string?];

function metrics(stats: Buyer | Operator | Admin): Metric[] {
  if ("totalOrders" in stats) return [
    ["Total orders", stats.totalOrders, Package],
    ["Active orders", stats.activeOrders, Truck, "Confirmed or dispatched"],
    ["Total kg purchased", stats.totalKgPurchased, Scale],
    ["Total spent", bdt.format(stats.totalSpent), Wallet, "BDT"],
  ];
  const batches: Metric = ["Total batches", stats.totalBatches, Package];
  const revenue: Metric = ["Total revenue", bdt.format(stats.totalRevenue), Wallet, "Gross payments · BDT"];
  if ("totalUsers" in stats) return [
    ["Total users", stats.totalUsers, Users],
    ["Total operators", stats.totalOperators, Tractor, stats.pendingOperators + " awaiting verification"],
    batches, revenue,
  ];
  return [batches, ["Open batches", stats.openBatches, Sprout], ["Total kg sold", stats.totalKgSold, Scale], revenue];
}

export function OverviewStats({ role, email }: { role: Role; email: string }) {
  const { api } = useAuth();
  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: ["dashboard", role, email],
    queryFn: async ({ signal }) =>
      (await api.get<Buyer | Operator | Admin>("/api/" + role + "/stats", { signal })).data,
    staleTime: 0,
  });
  if (isPending) return <div className="mt-6"><Skeleton layout="metrics" label="Loading statistics…" /></div>;
  return (
    <>
      {isError && <div role="alert" className="mt-6 flex flex-wrap items-center gap-4">
        {data ? "Couldn’t refresh these figures." : "Couldn’t load statistics."}
        <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>Try again</Button>
      </div>}
      {data && (
        <>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics(data).map(([label, value, Icon, note]) => (
              <div key={label} className="min-w-0 rounded-2xl border bg-card p-5">
                <dt className="flex items-center justify-between gap-2 text-sm font-medium">
                  {label}<span className="rounded-xl bg-secondary p-2 text-primary"><Icon size={20} aria-hidden /></span>
                </dt>
                <dd className="mt-3 text-3xl font-semibold text-primary tabular-nums wrap-anywhere">
                  {typeof value === "number" ? value.toLocaleString("en-BD") : value}
                </dd>
                {note && <dd className="mt-1 text-sm text-muted-foreground">{note}</dd>}
              </div>
            ))}
          </dl>
          {role === "admin" && "monthlyRevenue" in data && <RevenueChart rows={data.monthlyRevenue} />}
        </>
      )}
    </>
  );
}
