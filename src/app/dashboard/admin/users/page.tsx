"use client";
import { Skeleton } from "@/components/ui/skeleton";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { joinedDate, roleNames, userListPath, verificationRequest, type Member } from "@/lib/admin-users";
import { useAuth } from "@/providers/auth-provider";

function Avatar({ member }: { member: Member }) {
  const [failed, setFailed] = useState(false);
  if (member.image && !failed) {
    return <Image unoptimized src={member.image} alt="" width={44} height={44}
      className="size-11 shrink-0 rounded-full object-cover" onError={() => setFailed(true)} />;
  }
  return <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-primary">
    {member.name.trim().charAt(0).toUpperCase()}
  </span>;
}

function VerificationDialog({ member, close }: { member: Member; close: () => void }) {
  const { api } = useAuth();
  const cache = useQueryClient();
  const dialog = useRef<HTMLDialogElement>(null);
  const action = member.isVerified ? "Unverify" : "Verify";
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  const change = useMutation({
    mutationFn: async () => {
      const { url, data } = verificationRequest(member);
      return (await api.patch<Member>(url, data)).data;
    },
    onSuccess: updated => {
      cache.setQueriesData<Member[]>({ queryKey: ["admin-users"] }, rows =>
        rows?.map(row => row._id === updated._id ? updated : row));
      toast.success(updated.isVerified ? updated.name + " verified." : "Verification removed for " + updated.name + ".");
      close();
    },
    onError: error => {
      if (isAxiosError(error) && error.response?.status === 404) {
        toast.error("This operator is no longer available.");
        close();
      } else toast.error("Could not confirm the verification change. Check the latest status.");
    },
    onSettled: () => {
      void cache.invalidateQueries({ queryKey: ["admin-users"] });
      void cache.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
  });

  return (
    <dialog ref={dialog} aria-labelledby="verification-title" aria-describedby="verification-effect"
      onCancel={event => { event.preventDefault(); if (!change.isPending) close(); }}
      className="m-auto w-[92%] max-w-md rounded-2xl bg-card p-6 text-foreground backdrop:bg-black/50">
      <h2 id="verification-title" className="text-xl text-primary wrap-anywhere">{action} {member.name}?</h2>
      <p className="mt-2 text-sm text-muted-foreground wrap-anywhere">{member.email}</p>
      {member.farmName && <p className="text-sm wrap-anywhere">{member.farmName}</p>}
      <p id="verification-effect" className="my-5">
        {member.isVerified
          ? "This operator will immediately lose permission to publish, edit, delete or change the status of batches. Existing listings will stay visible."
          : "This operator will immediately be able to publish and manage harvest batches."}
      </p>
      {change.isError && <p role="alert" className="mb-4 text-destructive">Couldn’t confirm the change. Close this dialog and check the latest status.</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" disabled={change.isPending} onClick={close}>{change.isError ? "Close" : "Cancel"}</Button>
        <Button variant={member.isVerified ? "destructive" : "default"} disabled={change.isPending || change.isError}
          onClick={() => change.mutate()}>{change.isPending ? "Saving…" : action}</Button>
      </div>
    </dialog>
  );
}

export default function ManageUsers() {
  const { user, api } = useAuth();
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Member | null>(null);
  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: ["admin-users", user?.email, role],
    enabled: user?.role === "admin",
    staleTime: 0,
    queryFn: async ({ signal }) => (await api.get<Member[]>(userListPath(role), { signal })).data,
  });
  const term = search.trim().toLowerCase();
  const rows = data?.filter(member => [member.name, member.email, member.farmName]
    .some(value => value?.toLowerCase().includes(term)));

  return (
    <>
      <h1 className="text-3xl text-primary">Manage Users</h1>
      <div className="my-6 flex flex-wrap gap-3">
        <input type="search" aria-label="Search by name, email or farm" placeholder="Search by name, email or farm"
          className="min-w-0 flex-1 basis-64 rounded-xl border bg-card p-3"
          value={search} onChange={event => setSearch(event.target.value)} />
        <select aria-label="Filter by role" value={role} onChange={event => setRole(event.target.value)}
          className="rounded-xl border bg-card p-3">
          <option value="">All roles</option>
          {Object.entries(roleNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      {isPending && <Skeleton label="Loading users…" />}
      {isError && <div role="alert" className="mb-4 flex flex-wrap items-center gap-3">
        Couldn’t load the latest users. <Button disabled={isFetching} onClick={() => refetch()}>Retry</Button>
      </div>}
      {rows?.length === 0 && <div className="rounded-2xl border bg-card p-8 text-center">
        <p role="status">No users found.</p>
        {(role || search) && <Button className="mt-4" variant="outline" onClick={() => { setRole(""); setSearch(""); }}>Clear filters</Button>}
      </div>}
      {!!rows?.length && (
        <table className="block w-full text-left text-sm xl:table xl:overflow-hidden xl:rounded-2xl xl:bg-card">
          <caption className="sr-only">Registered users and operator verification</caption>
          <thead className="hidden bg-secondary xl:table-header-group">
            <tr>{["User", "Role", "District", "Joined", "Verification", "Action"].map(label =>
              <th key={label} scope="col" className="p-4">{label}</th>)}</tr>
          </thead>
          <tbody className="grid gap-4 md:grid-cols-2 xl:table-row-group">
            {rows.map(member => (
              <tr key={member._id} className="grid min-w-0 content-start gap-3 rounded-2xl border bg-card p-5 wrap-anywhere xl:table-row xl:border-x-0 xl:border-t-0 xl:last:border-b-0 xl:*:p-4">
                <th scope="row" className="text-left xl:max-w-xs">
                  <div className="flex items-center gap-3">
                    <Avatar key={member.image} member={member} />
                    <div className="min-w-0">
                      {member.name}
                      <p className="font-normal text-muted-foreground">{member.email}</p>
                      {member.role === "operator" && member.farmName && <p className="mt-1 font-medium text-primary">{member.farmName}</p>}
                    </div>
                  </div>
                </th>
                <td><span className="text-muted-foreground xl:hidden">Role · </span>{roleNames[member.role]}</td>
                <td><span className="text-muted-foreground xl:hidden">District · </span>{member.district || "Not provided"}</td>
                <td><span className="text-muted-foreground xl:hidden">Joined · </span>{joinedDate(member.createdAt)}</td>
                {member.role === "operator" ? (
                  <>
                    <td><span className={"rounded-full px-3 py-1 text-xs font-semibold " +
                      (member.isVerified ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-950")}>
                      {member.isVerified ? "Verified" : "Unverified"}
                    </span></td>
                    <td><Button size="sm" variant={member.isVerified ? "outline" : "default"}
                      disabled={isFetching || isError} onClick={() => setSelected(member)}
                      aria-label={(member.isVerified ? "Unverify " : "Verify ") + member.name}>
                      {member.isVerified ? "Unverify" : "Verify"}
                    </Button></td>
                  </>
                ) : <td colSpan={2} className="hidden text-muted-foreground xl:table-cell">Not applicable</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {selected && <VerificationDialog member={selected} close={() => setSelected(null)} />}
    </>
  );
}
