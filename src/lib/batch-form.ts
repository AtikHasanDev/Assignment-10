import { z } from "zod";

export function earliestHarvest(now = Date.now()) {
  // Start of tomorrow in Bangladesh (UTC+6).
  return new Date(now + 30 * 3600000).toISOString().slice(0, 10);
}

const weight = z.coerce.number().int().positive();
const price = z.coerce.number().positive().multipleOf(0.01);

export const batchSchema = (original?: string) => z.object({
  cropId: z.string().regex(/^[a-f0-9]{24}$/i, "Choose an active crop."),
  title: z.string().trim().min(1, "Enter a batch title.").max(160),
  description: z.string().trim().min(1, "Describe the harvest.").max(3000),
  district: z.string().trim().min(1, "Choose a district."),
  harvestDate: z.iso.date().refine(day => day === original || day >= earliestHarvest(), "Choose a future harvest date in Bangladesh."),
  totalKg: weight,
  minOrderKg: weight,
  pricePerKg: price,
  deliveryCharge: price,
}).refine(data => data.minOrderKg <= data.totalKg, {
  message: "Minimum order cannot exceed total weight.", path: ["minOrderKg"],
});

export const batchFields = batchSchema();

export function photoError(file: Pick<File, "type" | "size">) {
  if (!file.size || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Choose a JPEG, PNG or WebP image.";
  }
  if (file.size > 5 * 1024 * 1024) return "Choose an image up to 5 MB.";
}
