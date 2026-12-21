"use client";
import { useFormError } from "@/components/ui/use-form-error";

import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Camera, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { roleNames } from "@/lib/admin-users";
import { publicApi } from "@/lib/api";
import { profileChanges } from "@/lib/auth/form";
import { photoError } from "@/lib/photo";
import { useAuth } from "@/providers/auth-provider";

const field = "mt-2 block w-full rounded-xl border bg-background px-3 py-3 font-normal focus-visible:outline-primary";

export default function Profile() {
  const { user, api, refresh } = useAuth();
  const cache = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useFormError("profile-error");
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [failed, setFailed] = useState("");
  const districts = useQuery({
    queryKey: ["districts"], enabled: editing, staleTime: Infinity,
    queryFn: async ({ signal }) => (await publicApi.get<string[]>("/api/districts", { signal })).data,
  });

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  function cancel() {
    setEditing(false);
    setPhoto(null);
    setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || saving) return;
    const changes = profileChanges(user, new FormData(event.currentTarget));
    if (!changes.success) return setError(changes.error.issues[0].message);
    const body = new FormData();
    for (const [name, value] of Object.entries(changes.data)) {
      if (value !== undefined) body.set(name, value);
    }
    if (photo) body.set("image", photo.file);
    if (!Array.from(body.keys()).length) return setError("Make a change before saving.");

    setError("");
    setSaving(true);
    try {
      await api.patch("/api/profile", body, { timeout: 30000 });
    } catch (cause) {
      setError((isAxiosError(cause) && cause.response?.data?.message) || "Couldn’t save your profile. Please try again.");
      setSaving(false);
      return;
    }
    try {
      await refresh();
      void cache.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Profile updated.");
    } catch {
      toast.warning("Profile saved. Refresh the page to see your changes.");
    } finally {
      cancel();
      setSaving(false);
    }
  }

  if (!user) return null;
  const image = photo?.url || user.image;
  const operator = user.role === "operator";
  const details = [
    ["Phone", user.phone], ["District", user.district],
    ...(operator ? [["Farm name", user.farmName]] : []),
    ["Address", user.address],
  ];
  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl text-primary">Profile</h1>
        {!editing && <Button onClick={() => setEditing(true)}><Pencil aria-hidden />Edit profile</Button>}
      </div>
      <section className="flex flex-wrap items-center gap-5 rounded-2xl bg-secondary p-5 sm:p-7">
        <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full bg-card text-3xl text-primary">
          {image && failed !== image ? (
            // eslint-disable-next-line @next/next/no-img-element -- Local file previews and external account photos.
            <img src={image} alt={photo ? "New photo preview" : "Profile photo"} referrerPolicy="no-referrer"
              className="size-full object-cover" onError={() => {
                setFailed(image);
                if (photo) {
                  setPhoto(null);
                  setError("Couldn’t preview this image. Choose another photo.");
                }
              }} />
          ) : user.name.trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1 basis-48 wrap-anywhere">
          <h2 className="text-xl">{user.name}</h2>
          <p className="my-1 text-sm">{user.email}</p>
          <span className="text-sm font-semibold text-primary">{roleNames[user.role ?? "user"]}</span>
          {operator && <span className="text-sm"> · {user.isVerified ? "Verified" : "Awaiting verification"}</span>}
        </div>
      </section>
      {!editing ? (
        <dl className="mt-5 divide-y rounded-2xl border bg-card px-6">
          {details.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium whitespace-pre-line wrap-anywhere">{value || "Not provided"}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <form onSubmit={save} className="mt-5 rounded-2xl border bg-card p-5 sm:p-7">
          <fieldset disabled={saving} className="grid min-w-0 gap-5 text-sm font-medium sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full border px-4 py-2 focus-within:ring-2">
                <Camera size={18} aria-hidden />Change photo
                <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp"
                  onChange={event => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    const problem = photoError(file);
                    setError(problem || "");
                    setPhoto(problem ? null : { file, url: URL.createObjectURL(file) });
                  }} />
              </label>
              {photo && <button type="button" className="mt-2 text-primary underline" onClick={() => setPhoto(null)}>Undo photo change</button>}
              <p className="mt-2 font-normal text-muted-foreground">JPEG, PNG or WebP up to 5 MB. Uploaded to ImgBB when you save.</p>
            </div>
            <label>Full name
              <input name="name" autoComplete="name" className={field} required maxLength={100} defaultValue={user.name} />
            </label>
            <label>Phone
              <input name="phone" type="tel" autoComplete="tel" className={field} placeholder="01XXXXXXXXX"
                defaultValue={user.phone ?? ""} required={!!user.phone} />
            </label>
            <div>
              <label>District
                <select name="district" className={field} defaultValue={user.district ?? ""} disabled={!districts.data}
                  key={districts.data ? "ready" : "waiting"} required={!!user.district}>
                  <option value="">{districts.isPending ? "Loading districts…" : "Select district"}</option>
                  {districts.data?.map(name => <option key={name}>{name}</option>)}
                </select>
              </label>
              {districts.isError && <button type="button" className="mt-2 underline" onClick={() => districts.refetch()}>Retry loading districts</button>}
            </div>
            {operator && <label>Farm or group name
              <input name="farmName" className={field} maxLength={120} required defaultValue={user.farmName ?? ""} />
            </label>}
            <label className="sm:col-span-2">Address
              <textarea name="address" autoComplete="street-address" rows={3} maxLength={500} className={field} defaultValue={user.address ?? ""} />
            </label>
            {error && <p role="alert" className="text-destructive sm:col-span-2">{error}</p>}
            <div className="flex flex-wrap justify-end gap-3 sm:col-span-2">
              <Button type="button" variant="outline" onClick={cancel}>Cancel</Button>
              <Button type="submit">{saving ? "Saving…" : "Save changes"}</Button>
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}
