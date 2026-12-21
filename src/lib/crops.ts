import { z } from "zod";

export const cropFields = z.object({
  name: z.string().trim().min(1, "Enter a crop name.").max(120).transform(value => value.replace(/\s+/g, " ")),
  category: z.string().trim().min(1, "Choose a category."),
  season: z.string().trim().min(1, "Enter a season.").max(100),
  image: z.string().trim().pipe(z.url({ protocol: /^https?$/, error: "Enter an HTTP or HTTPS image URL." })),
  description: z.string().trim().min(1, "Enter a description.").max(1000),
  isActive: z.boolean(),
});

export type CropInput = z.infer<typeof cropFields>;
export type Crop = CropInput & { _id: string };
export type Change =
  | { type: "create"; values: CropInput }
  | { type: "edit"; crop: Crop; values: CropInput }
  | { type: "toggle" | "delete"; crop: Crop };

export function cropRequest(change: Change) {
  const base = "/api/crops";
  if (change.type === "create") return { method: "post", url: base, data: change.values };
  const url = base + "/" + change.crop._id;
  if (change.type === "delete") return { method: "delete", url };
  const data = change.type === "edit" ? change.values : { isActive: !change.crop.isActive };
  return { method: "patch", url, data };
}
