"use client";
import { Skeleton } from "@/components/ui/skeleton";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { categories } from "@/components/site/navigation";
import { Button } from "@/components/ui/button";
import { cropFields, cropRequest, type Change, type Crop } from "@/lib/crops";
import { useAuth } from "@/providers/auth-provider";

type Editor = { type: "create"; crop?: undefined } | { type: "edit" | "delete"; crop: Crop };
const field = "mt-1.5 block w-full rounded-xl border bg-background p-3 font-normal focus-visible:outline-primary";

function CropDialog({ editor, close, submit, busy, failure }: {
  editor: Editor; close: () => void; submit: (change: Change) => void; busy: boolean; failure: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [validation, setValidation] = useState("");
  const { type, crop } = editor;
  const deleting = type === "delete";
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (type === "delete") return submit({ type, crop });
    const form = new FormData(event.currentTarget);
    const result = cropFields.safeParse({ ...Object.fromEntries(form), isActive: form.has("isActive") });
    if (!result.success) return setValidation(result.error.issues[0].message);
    setValidation("");
    submit(type === "create" ? { type, values: result.data } : { type, crop, values: result.data });
  }

  return (
    <dialog ref={dialog} aria-labelledby="crop-heading" className="m-auto max-h-[90dvh] w-[92%] max-w-xl rounded-2xl bg-card p-5 text-foreground backdrop:bg-black/50 sm:p-7"
      onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
      <h2 id="crop-heading" className="mb-5 text-2xl text-primary wrap-anywhere">
        {deleting ? "Delete " + crop.name + "?" : crop ? "Edit crop" : "Add crop"}
      </h2>
      <form onSubmit={save}>
        <fieldset disabled={busy} className="grid min-w-0 gap-4 text-sm font-medium">
          {deleting ? (
            <p>This permanently removes the crop. If a batch uses it, you can deactivate it instead.</p>
          ) : (
            <>
              <label>Crop name
                <input className={field} name="name" required maxLength={120} defaultValue={crop?.name} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label>Category
                  <select className={field} name="category" required defaultValue={crop?.category ?? ""}>
                    <option value="">Choose a category</option>
                    {categories.map(name => <option key={name}>{name}</option>)}
                  </select>
                </label>
                <label>Season
                  <input className={field} name="season" required maxLength={100} defaultValue={crop?.season}
                    placeholder="May to July or Year-round" />
                </label>
              </div>
              <label>Image URL
                <input type="url" className={field} name="image" required defaultValue={crop?.image} placeholder="https://…" />
              </label>
              <label>Description
                <textarea className={field} name="description" rows={3} required maxLength={1000} defaultValue={crop?.description} />
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="isActive" className="size-4 accent-primary" defaultChecked={crop?.isActive ?? true} />
                Active and available for new batches
              </label>
            </>
          )}
          {(validation || failure) && <p role="alert" className="text-destructive">{validation || failure}</p>}
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={close}>Cancel</Button>
            <Button type="submit" variant={deleting ? "destructive" : "default"}>
              {busy ? "Saving…" : deleting ? "Delete crop" : crop ? "Save changes" : "Add crop"}
            </Button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}

export default function ManageCrops() {
  const { api, user } = useAuth();
  const cache = useQueryClient();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [failure, setFailure] = useState("");
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["crops", "admin", user?.email], enabled: user?.role === "admin", staleTime: 0,
    queryFn: async ({ signal }) => (await api.get<Crop[]>("/api/admin/crops", { signal })).data,
  });
  function close() {
    setFailure("");
    setEditor(null);
  }
  const change = useMutation({
    mutationFn: async (action: Change) => { await api.request(cropRequest(action)); },
    onMutate: () => setFailure(""),
    onSuccess: (_, action) => {
      close();
      const message = action.type === "create" ? "Crop added." : action.type === "edit" ? "Crop updated."
        : action.type === "delete" ? "Crop deleted." : action.crop.isActive ? "Crop deactivated." : "Crop activated.";
      toast.success(message);
    },
    onError: (error, action) => {
      const response = isAxiosError(error) ? error.response : undefined;
      const message = response?.status === 409 && (action.type === "create" || action.type === "edit")
        ? "A crop with this name already exists." : response?.data?.message || "Couldn’t save the crop. Please try again.";
      if (action.type === "delete" || action.type === "toggle") {
        close();
        toast.error(message);
      } else {
        setFailure(message);
        toast.error(message);
      }
    },
    onSettled: () => cache.invalidateQueries({ queryKey: ["crops"] }),
  });
  const rows = data?.filter(crop =>
    (!filter || crop.isActive === (filter === "active")) &&
    crop.name.toLowerCase().includes(search.trim().toLowerCase()));
  const busy = change.isPending;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl text-primary">Manage Crops</h1>
        <Button disabled={busy} onClick={() => setEditor({ type: "create" })}><Plus aria-hidden />Add crop</Button>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <input type="search" className="min-w-0 rounded-xl border bg-card p-3" placeholder="Search crops"
          aria-label="Search crops" value={search} onChange={event => setSearch(event.target.value)} />
        <select className="rounded-xl border bg-card p-3" aria-label="Crop status" value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
        </select>
      </div>
      {isPending && <Skeleton label="Loading crops…" />}
      {isError && <div role="alert">Couldn’t load crops. <Button onClick={() => refetch()}>Retry</Button></div>}
      {rows?.length === 0 && <p role="status" className="rounded-2xl border bg-card p-8 text-center">
        {data?.length ? "No crops match your filters." : "Add your first crop to start the catalogue."}
      </p>}
      {!!rows?.length && (
        <table className="block w-full text-left text-sm md:table md:overflow-hidden md:rounded-2xl md:bg-card">
          <caption className="sr-only">Crop catalogue</caption>
          <thead className="hidden bg-secondary md:table-header-group">
            <tr>{["Crop", "Category", "Season", "Status", "Actions"].map(title => <th key={title} scope="col" className="p-3">{title}</th>)}</tr>
          </thead>
          <tbody className="grid gap-4 md:table-row-group">
            {rows.map(crop => (
              <tr key={crop._id} className="grid min-w-0 gap-2 rounded-2xl border bg-card p-4 wrap-anywhere md:table-row md:border-x-0 md:border-t-0 md:last:border-b-0 md:*:p-3">
                <th scope="row">
                  <div className="flex items-center gap-3">
                    <Image unoptimized src={crop.image} width={48} height={48} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                    {crop.name}
                  </div>
                </th>
                <td><span className="text-muted-foreground md:hidden">Category · </span>{crop.category}</td>
                <td><span className="text-muted-foreground md:hidden">Season · </span>{crop.season}</td>
                <td><span className={"rounded-full px-3 py-1 text-xs font-semibold " + (crop.isActive ? "bg-green-100 text-green-900" : "bg-stone-200 text-stone-800")}>
                  {crop.isActive ? "Active" : "Inactive"}
                </span></td>
                <td>
                  <div className="flex flex-wrap gap-2 max-sm:*:grow max-sm:*:px-2" role="group" aria-label={"Actions for " + crop.name}>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => setEditor({ type: "edit", crop })}>Edit</Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => change.mutate({ type: "toggle", crop })}>
                      {crop.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button size="sm" variant="outline" className="text-destructive" disabled={busy}
                      onClick={() => setEditor({ type: "delete", crop })}>Delete</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {editor && <CropDialog editor={editor} close={close} busy={busy} failure={failure} submit={change.mutate} />}
    </>
  );
}
