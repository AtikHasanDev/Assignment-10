import type { ManagedBatch } from "@/lib/batches";

const badges = {
  open: "bg-green-100 text-green-900", dispatched: "bg-blue-100 text-blue-900",
  delivered: "bg-indigo-100 text-indigo-900", cancelled: "bg-orange-100 text-orange-900",
} satisfies Record<ManagedBatch["status"], string>;

export const batchStatuses = Object.keys(badges);

export function BatchStatus({ status }: { status: ManagedBatch["status"] }) {
  return <span className={"inline-block rounded-full px-3 py-1 text-sm font-medium capitalize " + badges[status]}>{status}</span>;
}
