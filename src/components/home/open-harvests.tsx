"use client";
import { Skeleton } from "@/components/ui/skeleton";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { publicApi } from "@/lib/api";
import { latestAvailable, type Batch } from "@/lib/batches";
import { BatchCard } from "@/components/batch-card";
import { Button } from "@/components/ui/button";

export function OpenHarvests() {
  const { data, isPending, refetch } = useQuery({
    queryKey: ["batches", "latest-available"],
    queryFn: ({ signal }) => latestAvailable(async (page) => {
      const response = await publicApi.get<{ batches: Batch[]; totalPages: number }>("/api/batches", {
        params: { sort: "newest", page, limit: 9 }, signal,
      });
      return response.data;
    }),
  });

  return (
    <section aria-labelledby="open-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-8 lg:py-20">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 id="open-heading" className="text-3xl text-primary sm:text-4xl">Open Harvest Batches</h2>
        <Link className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href="/batches">
          Browse all harvests <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
      {isPending ? <Skeleton layout="harvests" label="Loading open harvests…" /> : !data ? (
        <div role="alert">
          <p className="mb-4">We couldn’t load the harvests.</p>
          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      ) : data.length ? (
        <ul className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.map(batch => <li key={batch._id}><BatchCard batch={batch} /></li>)}
        </ul>
      ) : <p>No harvests are available for pre-order right now. Check back soon.</p>}
    </section>
  );
}
