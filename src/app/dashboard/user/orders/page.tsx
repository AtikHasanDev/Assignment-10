"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { harvestDate } from "@/lib/batches";
import type { BuyerOrder } from "@/lib/checkout";

const statuses = {
  pending: "bg-stone-100 text-stone-800",
  confirmed: "bg-blue-100 text-blue-900",
  dispatched: "bg-indigo-100 text-indigo-900",
  delivered: "bg-green-100 text-green-900",
  failed: "bg-red-100 text-red-900",
  cancelled: "bg-orange-100 text-orange-900",
};
const payments = {
  paid: "bg-emerald-100 text-emerald-900",
  unpaid: "bg-yellow-100 text-yellow-900",
  refund_pending: "bg-purple-100 text-purple-900",
};

export default function MyOrders() {
  const { api } = useAuth();
  const [status, setStatus] = useState("");
  const { data, isPending, refetch } = useQuery({
    queryKey: ["orders", status], staleTime: 0,
    queryFn: async ({ signal }) => (await api.get<BuyerOrder[]>("/api/orders", {
      signal, params: { status: status || undefined },
    })).data,
  });

  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <Link className="text-primary underline" href="/dashboard/user">Buyer dashboard</Link>
      <div className="my-7 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl text-primary">My Orders</h1>
        <select aria-label="Order status" className="rounded-xl border bg-card p-3 capitalize"
          value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">All orders</option>
          {Object.keys(statuses).map(name => <option key={name} value={name}>{name}</option>)}
        </select>
      </div>
      {isPending ? <p role="status">Loading orders…</p> : !data ? (
        <Button onClick={() => refetch()}>Retry loading orders</Button>
      ) : !data.length ? (
        <div className="space-y-5 py-12 text-center">
          <p>{status ? "No orders match this status." : "You haven’t placed an order yet."}</p>
          <Button asChild><Link href="/batches">Browse harvests</Link></Button>
        </div>
      ) : (
        <ul className="grid gap-4">
          {data.map(order => (
            <li key={order.tranId} className="flex flex-wrap items-center gap-5 rounded-2xl border bg-card p-5">
              <Image unoptimized width={100} height={100} src={order.image} alt="" className="size-24 rounded-xl object-cover" />
              <div className="grow space-y-1 wrap-anywhere">
                <h2 className="text-lg">{order.batchTitle}</h2>
                <p>{order.farmName}</p>
                <p className="text-sm text-muted-foreground">Harvest on {harvestDate.format(new Date(order.harvestDate))}</p>
                <p className="font-semibold">{order.quantityKg} kg · ৳{order.totalAmount.toFixed(2)}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm font-medium capitalize">
                <span className={`rounded-full px-3 py-1 ${statuses[order.status]}`}>{order.status}</span>
                <span className={`rounded-full px-3 py-1 ${payments[order.paymentStatus]}`}>{order.paymentStatus.replace("_", " ")}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
