"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { publicApi } from "@/lib/api";
import { Button } from "@/components/ui/button";

type Harvest = { _id: string; title: string; pricePerKg: number; availableKg: number };

export function HarvestList() {
  const params = useSearchParams();
  const category = params.get("category") || undefined;
  const search = params.get("search") || undefined;
  const page = Number(params.get("page") || 1);
  const { data, isPending, refetch } = useQuery({
    queryKey: ["batches", category, search, page],
    queryFn: async () => (await publicApi.get<{ batches: Harvest[]; totalPages: number }>("/api/batches", {
      params: { category, search, page },
    })).data,
  });
  const href = (page: number) => ({ pathname: "/batches", query: { category, search, page } });
  return (
    <>
      {(category || search) && <p className="mb-4">{[category, search].filter(Boolean).join(" · ")} · <Link className="underline" href="/batches">Show all</Link></p>}
      {isPending ? <p role="status">Loading harvests…</p> : !data ?
        <Button onClick={() => refetch()}>Retry loading harvests</Button> :
        <>
          {!data.batches.length && <p>No harvests found.</p>}
          <ul className="divide-y">
            {data.batches.map(batch => (
              <li key={batch._id} className="flex flex-wrap justify-between gap-2 py-4">
                <strong>{batch.title}</strong>
                <span>৳{batch.pricePerKg}/kg · {batch.availableKg ? batch.availableKg + " kg available" : "Sold out"}</span>
              </li>
            ))}
          </ul>
          {data.totalPages > 1 && <nav aria-label="Pages" className="mt-6 flex items-center gap-5">
            {page > 1 && <Link href={href(page - 1)}>Previous</Link>}
            <span>Page {page} of {data.totalPages}</span>
            {page < data.totalPages && <Link href={href(page + 1)}>Next</Link>}
          </nav>}
        </>}
    </>
  );
}
