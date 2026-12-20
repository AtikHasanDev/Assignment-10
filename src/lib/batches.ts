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
