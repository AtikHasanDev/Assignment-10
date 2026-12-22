"use client";
import { Skeleton } from "@/components/ui/skeleton";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useManagedBatches } from "@/components/dashboard/use-managed-batches";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import type { BuyerOrder } from "@/lib/checkout";
import { bdt } from "@/lib/dashboard";

type Order = BuyerOrder & {
  buyerName: string; buyerPhone: string; deliveryDistrict: string; deliveryPostcode?: string; deliveryAddress: string;
};

export default function BatchOrders() {
  const { id } = useParams<{ id: string }>();
  const { api, user } = useAuth();
  const batches = useManagedBatches();
  const batch = batches.data?.find(item => item._id === id);
  const orders = useQuery({
    queryKey: ["operator-orders", user?.email, id],
    enabled: !!batch, staleTime: 0,
    queryFn: async ({ signal }) => (await api.get<Order[]>("/api/operator/orders", {
      params: { batchId: id }, signal,
    })).data,
  });
  const rows = orders.data ?? [];
  const revenue = rows.reduce((sum, order) =>
    order.paymentStatus === "paid" ? sum + Math.round(order.totalAmount * 100) : sum, 0) / 100;
  return (
    <>
      <Link className="text-sm text-primary underline" href="/dashboard/operator/my-batches">Back to My Batches</Link>
      <h1 className="my-5 text-3xl text-primary wrap-anywhere">{batch?.title ?? "Batch orders"}</h1>
      {batches.isError || orders.isError ? (
        <Button onClick={() => { void batches.refetch(); if (batch) void orders.refetch(); }}>Retry loading orders</Button>
      ) : batches.isPending ? <Skeleton label="Loading batch…" />
        : !batch ? <p>Batch unavailable.</p>
        : orders.isPending ? <Skeleton label="Loading orders…" /> : (
          <>
            <dl className="mb-6 grid grid-cols-2 gap-4 rounded-2xl bg-secondary p-5 lg:grid-cols-4">
              <div><dt>Total orders</dt><dd>{rows.length}</dd></div>
              <div><dt>Kg sold</dt><dd>{batch.totalKg - batch.availableKg}</dd></div>
              <div><dt>Kg left</dt><dd>{batch.availableKg}</dd></div>
              <div><dt>Paid revenue</dt><dd>{bdt.format(revenue)}</dd></div>
            </dl>
            {!rows.length && <p>No orders for this batch yet.</p>}
            <ul className="grid gap-4">
              {rows.map(row => (
                <li key={row.tranId} className="grid gap-3 rounded-2xl border bg-card p-5 wrap-anywhere md:grid-cols-2">
                  <div>
                    <h2 className="text-lg">{row.buyerName}</h2>
                    <p>{row.buyerPhone}</p>
                    <p>{row.deliveryAddress} · {row.deliveryDistrict} {row.deliveryPostcode}</p>
                  </div>
                  <div>
                    <strong>{row.quantityKg} kg · {bdt.format(row.totalAmount)}</strong>
                    <p className="capitalize">Order · {row.status}</p>
                    <p className="capitalize">Payment · {row.paymentStatus.replace("_", " ")}</p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
    </>
  );
}
