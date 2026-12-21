"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { BatchForm } from "@/components/dashboard/batch-form";
import { useManagedBatches } from "@/components/dashboard/use-managed-batches";
import { useAuth } from "@/providers/auth-provider";
import { batchActions, harvestDate, type ManagedBatch } from "@/lib/batches";
import { bdt } from "@/lib/dashboard";

const labels = {
  dispatched: "Mark Dispatched", delivered: "Mark Delivered",
  cancelled: "Cancel Batch", delete: "Delete",
};
const warnings = {
  dispatched: "Confirmed orders will also be marked dispatched. You can no longer edit or cancel this batch.",
  delivered: "Dispatched orders will also be marked delivered. This is the final status.",
  cancelled: "Confirmed orders will be cancelled. Paid orders will become Refund Pending. This cannot be undone.",
  delete: "This permanently removes the batch. Batches with confirmed orders cannot be deleted.",
};
const badges = {
  open: "bg-green-100 text-green-900", dispatched: "bg-blue-100 text-blue-900",
  delivered: "bg-indigo-100 text-indigo-900", cancelled: "bg-orange-100 text-orange-900",
};
type Action = keyof typeof labels;
type Selection = { batch: ManagedBatch; action: Action };

function Confirm({ batch, action, close }: Selection & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { api } = useAuth();
  const cache = useQueryClient();
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const change = useMutation({
    mutationFn: async () => {
      const path = "/api/batches/" + batch._id;
      if (action === "delete") await api.delete(path);
      else await api.patch(path + "/status", { status: action });
    },
    onSuccess: () => {
      toast.success(action === "delete" ? "Batch deleted." : "Batch marked " + action + ".");
      close();
    },
    onError: error => {
      toast.error((isAxiosError(error) && error.response?.data?.message) || "Could not update the batch. Check its status and try again.");
      close();
    },
    onSettled: () => {
      for (const key of ["batches", "dashboard", "operator-orders"]) {
        void cache.invalidateQueries({ queryKey: [key] });
      }
    },
  });
  return (
    <dialog ref={dialog} aria-labelledby="confirm-title" aria-describedby="warning"
      onCancel={event => { event.preventDefault(); if (!change.isPending) close(); }}
      className="m-auto w-[92%] max-w-md rounded-2xl bg-card p-6 text-foreground backdrop:bg-black/50">
      <h2 id="confirm-title" className="text-xl wrap-anywhere">{labels[action]} · {batch.title}?</h2>
      <p id="warning" className="my-5">{warnings[action]}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" disabled={change.isPending} onClick={close}>Go back</Button>
        <Button disabled={change.isPending} onClick={() => change.mutate()}
          variant={action === "delete" || action === "cancelled" ? "destructive" : "default"}>
          {change.isPending ? "Saving…" : labels[action]}
        </Button>
      </div>
    </dialog>
  );
}

export default function MyBatches() {
  const { user } = useAuth();
  const { data, isPending, isError, refetch, isFetching } = useManagedBatches();
  const [editing, setEditing] = useState<ManagedBatch | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const verified = user?.isVerified;
  if (editing && verified) return <BatchForm batch={editing} onClose={() => setEditing(null)} />;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl text-primary">My Batches</h1>
        {verified && <Button asChild><Link href="/dashboard/operator/add-batch">Add a Batch</Link></Button>}
      </div>
      {!verified && <p className="mb-5 rounded-xl bg-amber-100 p-4 text-amber-950">Verification is required to manage batches.</p>}
      {isPending && <p role="status">Loading batches…</p>}
      {isError && <p role="alert">Couldn’t load batches. <Button onClick={() => refetch()}>Retry</Button></p>}
      {data?.length === 0 && <p className="rounded-2xl border bg-card p-10 text-center">You haven’t published any batches yet.</p>}
      <ul className="grid gap-4">
        {data?.map(batch => {
          const { sold, next, canEdit, canDelete } = batchActions(batch);
          return (
            <li key={batch._id} className="min-w-0 rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-center gap-4">
                <Image unoptimized src={batch.image} width={96} height={96} alt="" className="size-20 rounded-xl object-cover" />
                <div className="min-w-0 flex-1 basis-40 wrap-anywhere">
                  <h2 className="text-lg">{batch.title}</h2>
                  <p className="text-sm text-muted-foreground">{batch.cropName} · {batch.district}</p>
                </div>
                <span className={"rounded-full px-3 py-1 text-sm font-medium capitalize " + badges[batch.status]}>{batch.status}</span>
              </div>
              <dl className="my-5 grid grid-cols-2 gap-4 rounded-xl bg-secondary p-4 text-sm sm:grid-cols-3">
                <div><dt>Harvest date</dt><dd className="font-semibold">{harvestDate.format(new Date(batch.harvestDate))}</dd></div>
                <div><dt>Sold / total kg</dt><dd className="font-semibold">{sold} / {batch.totalKg}</dd></div>
                <div><dt>Price per kg</dt><dd className="font-semibold">{bdt.format(batch.pricePerKg)}</dd></div>
              </dl>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline"><Link href={"/dashboard/operator/my-batches/" + batch._id}>View Orders</Link></Button>
                {verified && !isError && <>
                  {canEdit && <Button size="sm" variant="outline" onClick={() => { setEditing(batch); window.scrollTo(0, 0); }}>Edit</Button>}
                  {next && <Button size="sm" disabled={isFetching} onClick={() => setSelection({ batch, action: next })}>{labels[next]}</Button>}
                  {canEdit && <Button size="sm" variant="outline" className="text-destructive" onClick={() => setSelection({ batch, action: "cancelled" })}>Cancel Batch</Button>}
                  {canDelete && <Button size="sm" variant="outline" className="text-destructive" onClick={() => setSelection({ batch, action: "delete" })}>Delete</Button>}
                </>}
              </div>
            </li>
          );
        })}
      </ul>
      {selection && verified && <Confirm {...selection} close={() => setSelection(null)} />}
    </>
  );
}
