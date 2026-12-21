"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useBuyerOrders } from "@/components/dashboard/use-buyer-orders";
import { Button } from "@/components/ui/button";
import { paymentHistory, type BuyerPayment } from "@/lib/checkout";
import { bdt } from "@/lib/dashboard";
import { useAuth } from "@/providers/auth-provider";

const badges = {
  VALID: "bg-emerald-100 text-emerald-900",
  FAILED: "bg-red-100 text-red-900",
  CANCELLED: "bg-orange-100 text-orange-900",
};
const date = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short",
});

export default function PaymentHistory() {
  const { api, user } = useAuth();
  const [status, setStatus] = useState("");
  const orders = useBuyerOrders();
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["payments", user?.email],
    staleTime: 0,
    queryFn: async ({ signal }) => (await api.get<BuyerPayment[]>("/api/payments", { signal })).data,
  });
  const rows = paymentHistory(data ?? [], orders.data).filter(row => !status || row.status === status);

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl text-primary">Payment History</h1>
          <p className="mt-1 text-sm text-muted-foreground">SSLCommerz transactions in BDT · Bangladesh time</p>
        </div>
        <select aria-label="Payment status" className="rounded-xl border bg-card p-3"
          value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">All payments</option>
          {Object.keys(badges).map(name => <option key={name}>{name}</option>)}
        </select>
      </div>
      {isPending && <p role="status">Loading payments…</p>}
      {isError && <div role="alert" className="mb-4 flex flex-wrap items-center gap-3">
        Couldn’t {data ? "refresh" : "load"} payments.
        <Button disabled={isFetching} onClick={() => refetch()}>Try again</Button>
      </div>}
      {data && !rows.length && (
        <div className="space-y-5 rounded-2xl border bg-card p-10 text-center">
          <p role="status">{status ? "No payments match this status." : "You have no payment records yet."}</p>
          {status ? <Button onClick={() => setStatus("")}>Show all payments</Button>
            : <Button asChild><Link href="/batches">Browse harvests</Link></Button>}
        </div>
      )}
      {rows.length > 0 && (
        <>
          {orders.isError && <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 text-sm">
            Batch titles and refund updates may be unavailable.
            <Button variant="outline" disabled={orders.isFetching} onClick={() => orders.refetch()}>Retry orders</Button>
          </div>}
          <ul className="grid gap-4">
            {rows.map(row => (
              <li key={row._id} className="min-w-0 rounded-2xl border bg-card p-5 wrap-anywhere">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg">{row.batchTitle || row.cropName}</h2>
                    {row.batchTitle && <p className="text-sm text-muted-foreground">{row.cropName}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-lg tabular-nums">{bdt.format(row.amount)}</strong>
                    <span className={"rounded-full px-3 py-1 text-xs font-semibold " + badges[row.status]}>{row.status}</span>
                    {row.refundPending && <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-900">Refund pending</span>}
                  </div>
                </div>
                <dl className="mt-4 grid gap-4 border-t pt-4 text-sm md:grid-cols-[2fr_1fr_1fr]">
                  <div><dt className="text-muted-foreground">Transaction ID</dt><dd className="select-all font-mono">{row.tranId}</dd></div>
                  <div><dt className="text-muted-foreground">Method</dt><dd>{row.cardType?.trim() || "Not recorded"}</dd></div>
                  <div><dt className="text-muted-foreground">Date</dt><dd><time dateTime={row.createdAt}>{date.format(new Date(row.createdAt))}</time></dd></div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
