"use client";
import { Skeleton } from "@/components/ui/skeleton";

import Image from "next/image";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { BatchStatus, batchStatuses } from "@/components/dashboard/batch-status";
import { Button } from "@/components/ui/button";
import { adminBatchPath, batchSales, harvestDate, type AdminBatch } from "@/lib/batches";
import { useAuth } from "@/providers/auth-provider";

const kg = new Intl.NumberFormat("en-BD");

function BatchRow({ batch }: { batch: AdminBatch }) {
  const { sold, percent } = batchSales(batch);
  return (
    <tr className="grid min-w-0 content-start gap-3 rounded-2xl border bg-card p-5 wrap-anywhere xl:table-row xl:border-x-0 xl:border-t-0 xl:last:border-b-0 xl:*:p-4">
      <th scope="row" className="text-left xl:max-w-xs">
        <div className="flex items-center gap-3">
          <Image unoptimized src={batch.image} alt="" width={60} height={60} className="size-14 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0">
            {batch.title}
            <p className="font-normal text-muted-foreground">{batch.cropName} · {batch.district}</p>
          </div>
        </div>
      </th>
      <td>
        <span className="text-muted-foreground xl:hidden">Operator · </span>{batch.operatorName}
        <p className="text-muted-foreground">{batch.farmName}</p>
      </td>
      <td>
        <span className="text-muted-foreground xl:hidden">Harvest · </span>
        <time dateTime={batch.harvestDate}>{harvestDate.format(new Date(batch.harvestDate))}</time>
      </td>
      <td className="xl:min-w-40">
        <span className="text-muted-foreground xl:hidden">Sold / total · </span>
        <span className="font-medium tabular-nums">{kg.format(sold)} / {kg.format(batch.totalKg)} kg</span>
        <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary" style={{ width: percent + "%" }} />
        </div>
      </td>
      <td><BatchStatus status={batch.status} /></td>
    </tr>
  );
}

export default function AllBatches() {
  const { api, user } = useAuth();
  const [status, setStatus] = useState("");
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["batches", "admin", user?.email, status],
    enabled: user?.role === "admin",
    staleTime: 0,
    queryFn: async ({ signal }) => (await api.get<AdminBatch[]>(adminBatchPath(status), { signal })).data,
  });

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl text-primary">All Batches</h1>
          <p className="mt-1 text-sm text-muted-foreground" role="status">
            {data && (data.length === 1 ? "1 batch" : data.length + " batches")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Filter by batch status" className="rounded-xl border bg-card p-3 text-sm capitalize"
            value={status} onChange={event => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {batchStatuses.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
          </select>
          <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
            <RefreshCw aria-hidden className={isFetching ? "motion-safe:animate-spin" : ""} />
            {isError ? "Retry" : "Refresh"}
          </Button>
        </div>
      </div>
      {isPending && <Skeleton label="Loading harvests…" />}
      {isError && <p role="alert" className="mb-4 text-destructive">
        {data ? "Refresh failed. Showing the last available results." : "Couldn’t load harvest batches. Please retry."}
      </p>}
      {data?.length === 0 && (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <p>{status ? "No batches match this status." : "No batches have been published yet."}</p>
          {status && <Button className="mt-4" variant="outline" onClick={() => setStatus("")}>Show all batches</Button>}
        </div>
      )}
      {!!data?.length && (
        <table className="block w-full text-left text-sm xl:table xl:overflow-hidden xl:rounded-2xl xl:bg-card">
          <caption className="sr-only">Harvest batches across all operators</caption>
          <thead className="hidden bg-secondary xl:table-header-group">
            <tr>{["Batch and crop", "Operator", "Harvest date", "Sold / total kg", "Status"].map(label =>
              <th key={label} scope="col" className="p-4">{label}</th>)}</tr>
          </thead>
          <tbody className="grid gap-4 md:grid-cols-2 xl:table-row-group">
            {data.map(batch => <BatchRow key={batch._id} batch={batch} />)}
          </tbody>
        </table>
      )}
    </>
  );
}
