export type Batch = {
  _id: string;
  title: string;
  cropName: string;
  image: string;
  district: string;
  farmName: string;
  harvestDate: string;
  pricePerKg: number;
  availableKg: number;
  status: string;
};

export const harvestDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeZone: "Asia/Dhaka",
});

export async function latestAvailable<T extends Pick<Batch, "_id" | "status" | "availableKg">>(
  load: (page: number) => Promise<{ batches: T[]; totalPages: number }>,
) {
  const selected = new Map<string, T>();
  for (let page = 1; ; page++) {
    const { batches, totalPages } = await load(page);
    for (const batch of batches) {
      if (batch.status === "open" && batch.availableKg > 0) selected.set(batch._id, batch);
      if (selected.size === 6) return [...selected.values()];
    }
    if (!batches.length || page >= totalPages) return [...selected.values()];
  }
}

export type ManagedBatch = Batch & {
  cropId: string;
  description: string;
  totalKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: "open" | "dispatched" | "delivered" | "cancelled";
};

export function batchActions(batch: Pick<ManagedBatch, "status" | "totalKg" | "availableKg">) {
  const { sold } = batchSales(batch);
  return {
    sold,
    canEdit: batch.status === "open",
    canDelete: sold === 0 || batch.status === "cancelled",
    next: batch.status === "open" ? "dispatched" : batch.status === "dispatched" ? "delivered" : null,
  } as const;
}

export function harvestInput(value: string) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Dhaka" }).format(new Date(value));
}

export type AdminBatch = ManagedBatch & { operatorName: string };

export function adminBatchPath(status: string) {
  return status ? "/api/admin/batches?status=" + encodeURIComponent(status) : "/api/admin/batches";
}

export function batchSales(batch: Pick<ManagedBatch, "totalKg" | "availableKg">) {
  const sold = batch.totalKg - batch.availableKg;
  return { sold, percent: batch.totalKg ? (sold / batch.totalKg) * 100 : 0 };
}
