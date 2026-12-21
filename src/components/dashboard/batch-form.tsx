"use client";
import { useFormError } from "@/components/ui/use-form-error";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { DescriptionWriter } from "./description-writer";
import { Button } from "@/components/ui/button";
import { publicApi } from "@/lib/api";
import { batchActions, harvestInput, type ManagedBatch } from "@/lib/batches";
import { batchSchema, earliestHarvest } from "@/lib/batch-form";
import { photoError } from "@/lib/photo";
import { useAuth } from "@/providers/auth-provider";

const field = "mt-2 block w-full min-w-0 rounded-xl border bg-background p-3 font-normal focus-visible:outline-primary";
const panel = "grid min-w-0 gap-5 rounded-2xl border bg-card p-5 sm:grid-cols-2 sm:p-7";
const numbers = [
  ["totalKg", "Total weight (kg)", 1],
  ["minOrderKg", "Minimum order (kg)", 1],
  ["pricePerKg", "Price per kg (BDT)", 0.01],
  ["deliveryCharge", "Delivery charge (BDT)", 0.01],
] as const;

export function BatchForm({ batch, onClose }: { batch?: ManagedBatch; onClose?: () => void }) {
  const original = batch && harvestInput(batch.harvestDate);
  const sold = batch ? batchActions(batch).sold : 0;
  const { user, api, refresh } = useAuth();
  const verified = user?.role === "operator" && user.isVerified === true;
  const router = useRouter();
  const cache = useQueryClient();
  const [cropId, setCropId] = useState("");
  const [district, setDistrict] = useState(batch?.district || user?.district || "");
  const [description, setDescription] = useState(batch?.description || "");
  const [preview, setPreview] = useState("");
  const [error, setError] = useFormError("batch-form-error");
  const [busy, setBusy] = useState("");
  const uploaded = useRef<{ file: File; image: string } | null>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const crops = useQuery({
    queryKey: ["crops", "public"], enabled: verified && !batch, staleTime: 0,
    queryFn: async ({ signal }) => (await publicApi.get<{ _id: string; name: string; isActive: boolean }[]>("/api/crops", { signal })).data,
    select: rows => rows.filter(row => row.isActive),
  });
  const districts = useQuery({
    queryKey: ["districts"], enabled: verified, staleTime: Infinity,
    queryFn: async () => (await publicApi.get<string[]>("/api/districts")).data,
  });

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !verified) return;
    const form = new FormData(event.currentTarget);
    const fields = batchSchema(original).safeParse(Object.fromEntries(form));
    if (!fields.success) return setError(fields.error.issues[0].message);
    const file = form.get("image");
    if (!(file instanceof File)) return setError("Choose a batch photo.");
    if (fields.data.totalKg < sold) return setError("Total weight cannot be less than the quantity sold.");
    const problem = batch && !file.name ? undefined : photoError(file);
    if (problem) return setError(problem);

    setError("");
    try {
      if (file.name && uploaded.current?.file !== file) {
        setBusy("Uploading photo…");
        const body = new FormData();
        body.set("image", file);
        const { data } = await api.post<{ image: string }>("/api/operator/batch-image", body, { timeout: 30000 });
        uploaded.current = { file, image: data.image };
      }
      if (batch) {
        setBusy("Saving changes…");
        const { cropId, harvestDate, ...changes } = fields.data;
        if (cropId !== batch.cropId) throw new Error("Crop cannot change");
        await api.patch("/api/batches/" + batch._id, {
          ...changes,
          harvestDate: harvestDate === original ? undefined : harvestDate,
          image: uploaded.current?.image,
        });
      } else {
        setBusy("Publishing batch…");
        if (!uploaded.current) throw new Error("Missing photo");
        await api.post("/api/batches", { ...fields.data, image: uploaded.current.image });
      }
      void cache.invalidateQueries({ queryKey: ["batches"] });
      void cache.invalidateQueries({ queryKey: ["dashboard", "operator"] });
      if (batch) {
        toast.success("Batch updated.");
        onClose?.();
        return;
      }
      toast.success("Batch published and open for pre-orders.");
      router.replace("/dashboard/operator");
    } catch (cause) {
      setBusy("");
      const status = isAxiosError(cause) ? cause.response?.status : undefined;
      if (status === 403) {
        setError("Only verified operators can manage batches.");
        void refresh();
        return;
      }
      if (!batch && status === 404 && uploaded.current) void crops.refetch();
      setError(isAxiosError(cause) && cause.response?.data?.message ||
        (batch ? "Couldn’t save changes." : uploaded.current ? "Couldn’t confirm publication. Check your dashboard before retrying." : "Photo upload failed. Please try again."));
    }
  }

  if (!verified) return <p role="status">Only verified operators can add a batch.</p>;
  return (
    <>
      <h1 className="text-3xl text-primary">{batch ? "Edit batch" : "Add a Batch"}</h1>
      <dl className="my-6 grid gap-4 rounded-2xl bg-secondary p-5 text-sm wrap-anywhere md:grid-cols-3">
        <div><dt className="text-muted-foreground">Operator</dt><dd>{user.name}</dd></div>
        <div><dt className="text-muted-foreground">Email</dt><dd>{user.email}</dd></div>
        <div><dt className="text-muted-foreground">Farm or group</dt><dd>{user.farmName}</dd></div>
      </dl>
      <form onSubmit={publish}>
        <fieldset disabled={!!busy} className="grid min-w-0 gap-5 text-sm font-medium">
          <section className={panel}>
            <h2 className="text-xl text-primary sm:col-span-2">Harvest details</h2>
            <label>Crop
              {batch ? <>
                <input type="hidden" name="cropId" value={batch.cropId} />
                <input className={field} readOnly value={batch.cropName} />
              </> : <select name="cropId" className={field} required value={cropId} onChange={event => setCropId(event.target.value)}>
                <option value="">{crops.isPending ? "Loading crops…" : "Choose a crop"}</option>
                {crops.data?.map(crop => <option key={crop._id} value={crop._id}>{crop.name}</option>)}
              </select>}
            </label>
            <label>Batch title
              <input name="title" defaultValue={batch?.title} className={field} required maxLength={160} placeholder="Rajshahi Himsagar mangoes" />
            </label>
            <label>District
              <select key={districts.data ? "ready" : "waiting"} name="district" className={field} required value={district} onChange={event => setDistrict(event.target.value)}>
                <option value="">{districts.isPending ? "Loading districts…" : "Choose a district"}</option>
                {districts.data?.map(name => <option key={name}>{name}</option>)}
              </select>
            </label>
            <label>Harvest date (Bangladesh)
              <input name="harvestDate" type="date" defaultValue={original} min={original && original < earliestHarvest() ? original : earliestHarvest()} required className={field} />
            </label>
            {!batch && <DescriptionWriter key={cropId + district} cropId={cropId} district={district} onInsert={setDescription} />}
            <label className="sm:col-span-2">Description
              <textarea name="description" value={description} onChange={event => setDescription(event.target.value)} className={field} rows={4} required maxLength={3000}
                placeholder="Describe the variety, growing conditions and packaging." />
            </label>
            {(districts.isError || (!batch && (crops.isError || crops.data?.length === 0))) && (
              <div className="flex flex-wrap items-center gap-3 sm:col-span-2" role="alert">
                {crops.data?.length === 0 ? "No active crops are available." : "Couldn’t load the form options."}
                <Button type="button" variant="outline" onClick={() => { if (!batch) void crops.refetch(); void districts.refetch(); }}>Retry</Button>
              </div>
            )}
            <div className="flex min-w-0 flex-wrap items-center gap-4 rounded-xl border border-dashed p-4 sm:col-span-2">
              {(preview || batch) && (
                // eslint-disable-next-line @next/next/no-img-element -- Local object URL for the selected file.
                <img src={preview || batch?.image} alt="Selected batch preview" className="h-28 w-40 rounded-lg object-cover" />
              )}
              <label className="min-w-0 flex-1 basis-52">Batch photo
                <input required={!batch} type="file" name="image" accept="image/jpeg,image/png,image/webp"
                  className="my-2 block w-full truncate file:mr-3 file:cursor-pointer file:rounded-lg file:bg-secondary file:p-2"
                  onChange={event => {
                    const file = event.target.files?.[0];
                    const message = file ? photoError(file) : "";
                    uploaded.current = null;
                    setError(message || "");
                    if (message) event.target.value = "";
                    setPreview(file && !message ? URL.createObjectURL(file) : "");
                  }} />
                <span className="font-normal text-muted-foreground">JPEG, PNG or WebP up to 5 MB. Uploaded to ImgBB on save.</span>
              </label>
            </div>
          </section>
          <section className={panel}>
            <h2 className="text-xl text-primary sm:col-span-2">Quantity and pricing</h2>
            {numbers.map(([name, label, step]) => (
              <label key={name}>{label}
                <input className={field} required name={name} defaultValue={batch?.[name]} type="number" min={name === "totalKg" ? Math.max(sold, 1) : step} step={step} />
              </label>
            ))}
          </section>
          {error && <p role="alert" className="text-destructive">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-normal text-muted-foreground">{batch ? sold + " kg already sold" : "Publishing opens the full quantity for pre-orders."}</p>
            {onClose && <Button type="button" variant="outline" onClick={onClose}>Discard changes</Button>}
            <Button type="submit" disabled={!!busy || (!batch && !crops.data?.length) || !districts.data?.length}>
              {busy || (batch ? "Save changes" : "Publish batch")}
            </Button>
          </div>
        </fieldset>
      </form>
    </>
  );
}
