"use client";
import { Skeleton } from "@/components/ui/skeleton";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { paymentBadges, paymentDate } from "@/components/dashboard/payment-display";
import { Button } from "@/components/ui/button";
import { transactionSummary, type AdminPayment } from "@/lib/checkout";
import { bdt } from "@/lib/dashboard";
import { useAuth } from "@/providers/auth-provider";

function TransactionRow({ payment }: { payment: AdminPayment }) {
  return (
    <tr className="grid min-w-0 content-start gap-3 rounded-2xl border bg-card p-5 wrap-anywhere xl:table-row xl:border-x-0 xl:border-t-0 xl:last:border-b-0 xl:*:p-3">
      <th scope="row" className="text-left font-normal">
        <span className="block text-xs text-muted-foreground xl:hidden">Transaction ID</span>
        <span className="select-all font-mono text-xs">{payment.tranId}</span>
        <time className="mt-1 block text-xs text-muted-foreground" dateTime={payment.createdAt}>
          {paymentDate.format(new Date(payment.createdAt))}
        </time>
      </th>
      <td><span className="block text-xs text-muted-foreground xl:hidden">Buyer</span>{payment.buyerEmail}</td>
      <td><span className="block text-xs text-muted-foreground xl:hidden">Operator</span>{payment.operatorEmail}</td>
      <td><span className="block text-xs text-muted-foreground xl:hidden">Crop</span>{payment.cropName}</td>
      <td>
        <strong className="tabular-nums">{bdt.format(payment.amount)}</strong>
        <span className="block text-xs text-muted-foreground">{payment.cardType?.trim() || "Method not recorded"}</span>
      </td>
      <td><span className={"inline-block rounded-full px-3 py-1 text-xs font-semibold " + paymentBadges[payment.status]}>
        {payment.status}
      </span></td>
    </tr>
  );
}

export default function Transactions() {
  const { user, api } = useAuth();
  const [status, setStatus] = useState("");
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["payments", "admin", user?.email],
    enabled: user?.role === "admin",
    staleTime: 0,
    queryFn: async ({ signal }) =>
      (await api.get<AdminPayment[]>("/api/admin/payments", { signal })).data,
  });
  const { rows, totalRevenue } = transactionSummary(data ?? [], status);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl text-primary">Transactions</h1>
        <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
          <RefreshCw aria-hidden className={isFetching ? "motion-safe:animate-spin" : ""} />
          {isError ? "Retry" : "Refresh"}
        </Button>
      </div>
      {isPending && <Skeleton label="Loading transactions…" />}
      {isError && <p role="alert" className="mb-4 text-destructive">
        {data ? "Refresh failed. Showing the last available figures." : "Couldn’t load transactions. Please retry."}
      </p>}
      {data && (
        <>
          <section className="rounded-2xl bg-secondary p-6" aria-labelledby="revenue">
            <h2 id="revenue" className="text-sm font-medium">Total valid revenue · BDT</h2>
            <p className="my-2 text-3xl font-semibold text-primary tabular-nums wrap-anywhere">{bdt.format(totalRevenue)}</p>
            <p className="text-sm text-muted-foreground">All-time gross receipts, including payments awaiting refunds.</p>
          </section>
          <div className="my-5 flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-sm text-muted-foreground">
              {rows.length} of {data.length} transactions · Bangladesh time
            </p>
            <select aria-label="Payment status" value={status} onChange={event => setStatus(event.target.value)}
              className="rounded-xl border bg-card p-3 text-sm">
              <option value="">All statuses</option>
              {Object.keys(paymentBadges).map(value => <option key={value}>{value}</option>)}
            </select>
          </div>
          {!rows.length ? (
            <div className="rounded-2xl border bg-card p-8 text-center">
              <p>{status ? "No transactions match this status." : "No payments have been recorded yet."}</p>
              {status && <Button variant="outline" className="mt-4" onClick={() => setStatus("")}>Show all transactions</Button>}
            </div>
          ) : (
            <table className="block w-full text-left text-sm xl:table xl:overflow-hidden xl:rounded-2xl xl:bg-card">
              <caption className="sr-only">Payment transactions across all buyers and operators</caption>
              <thead className="hidden bg-secondary xl:table-header-group">
                <tr>{["Transaction ID / date", "Buyer", "Operator", "Crop", "Amount / method", "Status"].map(label =>
                  <th key={label} scope="col" className="p-3">{label}</th>)}</tr>
              </thead>
              <tbody className="grid gap-4 md:grid-cols-2 xl:table-row-group">
                {rows.map(payment => <TransactionRow key={payment._id} payment={payment} />)}
              </tbody>
            </table>
          )}
        </>
      )}
    </>
  );
}
