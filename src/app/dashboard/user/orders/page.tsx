"use client";
import { Skeleton } from "@/components/ui/skeleton";

import { KitchenTips } from "@/components/kitchen-tips";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useBuyerOrders } from "@/components/dashboard/use-buyer-orders";
import { Button } from "@/components/ui/button";
import { bdt } from "@/lib/dashboard";
import { harvestDate } from "@/lib/batches";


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
  const [status, setStatus] = useState("");
  const { data, isPending, isError, isFetching, refetch } = useBuyerOrders(status);

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl text-primary">My Orders</h1>
          <Link className="text-sm text-primary underline underline-offset-4" href="/dashboard/user/payments">View payment history</Link>
        </div>
        <select aria-label="Order status" className="rounded-xl border bg-card p-3 capitalize"
          value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">All orders</option>
          {Object.keys(statuses).map(name => <option key={name} value={name}>{name}</option>)}
        </select>
      </div>
      {isPending && <Skeleton label="Loading orders…" />}
      {isError && <div role="alert" className="mb-4 flex flex-wrap items-center gap-3">
        Couldn’t {data ? "refresh" : "load"} orders.
        <Button disabled={isFetching} onClick={() => refetch()}>Try again</Button>
      </div>}
      {data && !data.length && (
        <div className="space-y-5 rounded-2xl border bg-card p-10 text-center">
          <p role="status">{status ? "No orders match this status." : "You haven’t placed an order yet."}</p>
          {status ? <Button onClick={() => setStatus("")}>Show all orders</Button>
            : <Button asChild><Link href="/batches">Browse harvests</Link></Button>}
        </div>
      )}
      {data && data.length > 0 && (
        <ul className="grid gap-4">
          {data.map(order => (
            <li key={order.tranId} className="grid min-w-0 gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-[auto_1fr] xl:grid-cols-[auto_1fr_auto] xl:items-center">
              <Image unoptimized width={120} height={120} src={order.image} alt="" className="h-40 w-full rounded-xl object-cover sm:size-28" />
              <div className="min-w-0 space-y-1 wrap-anywhere">
                <h2 className="text-lg">{order.batchTitle}</h2>
                <p>{order.farmName}</p>
                <p className="text-sm text-muted-foreground">Harvest on {harvestDate.format(new Date(order.harvestDate))}</p>
                <p className="font-semibold tabular-nums">{order.quantityKg} kg · {bdt.format(order.totalAmount)}</p>
                <p className="text-xs text-muted-foreground">Transaction ID <span className="select-all font-mono">{order.tranId}</span></p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm font-medium capitalize sm:col-span-2 xl:col-span-1">
                <span className={`rounded-full px-3 py-1 ${statuses[order.status]}`}><span className="sr-only">Order status </span>{order.status}</span>
                <span className={`rounded-full px-3 py-1 ${payments[order.paymentStatus]}`}><span className="sr-only">Payment status </span>{order.paymentStatus.replace("_", " ")}</span>
              </div>
              {order.paymentStatus === "paid" && <KitchenTips batchId={order.batchId} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
