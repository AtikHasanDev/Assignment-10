"use client";
import { Skeleton } from "@/components/ui/skeleton";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Search, Sprout } from "lucide-react";
import { BatchCard } from "@/components/batch-card";
import { categories } from "@/components/site/navigation";
import { Button } from "@/components/ui/button";
import { publicApi } from "@/lib/api";
import type { Batch } from "@/lib/batches";
import { marketplaceHref, marketplaceQuery, sortOptions } from "@/lib/marketplace";

type Results = { batches: Batch[]; totalPages: number; total: number };
const control = "h-11 w-full min-w-0 rounded-xl border border-input bg-card px-3 text-base font-normal focus-visible:outline-ring";

export function HarvestList() {
  const router = useRouter();
  const params = useSearchParams();
  const filters = marketplaceQuery(params);
  const { category, district, search, sort, page } = filters;
  const districts = useQuery({
    queryKey: ["districts"], staleTime: Infinity,
    queryFn: async () => (await publicApi.get<string[]>("/api/districts")).data,
  });
  const { data, isPending, refetch } = useQuery({
    queryKey: ["batches", "marketplace", filters],
    queryFn: async ({ signal }) => (await publicApi.get<Results>("/api/batches", {
      signal,
      params: { search: search || undefined, category: category || undefined,
        district: district || undefined, sort, page, limit: 9 },
    })).data,
  });

  function apply(form: HTMLFormElement) {
    const fields = new FormData(form);
    const next = marketplaceQuery({ get: key => String(fields.get(key) ?? "") });
    router.push(marketplaceHref(next), { scroll: false });
  }

  return (
    <>
      <form
        role="search"
        key={params.toString()}
        className="grid items-end gap-4 rounded-2xl bg-secondary p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]"
        onSubmit={event => { event.preventDefault(); apply(event.currentTarget); }}
        onChange={event => { if (event.target instanceof HTMLSelectElement) apply(event.currentTarget); }}
      >
        <div className="min-w-0">
          <label htmlFor="batch-search" className="text-sm font-semibold">Batch title or crop</label>
          <div className="mt-2 flex gap-2">
            <input type="search" id="batch-search" name="search" className={control}
              placeholder="Search harvests" defaultValue={search} maxLength={160} />
            <Button type="submit" size="icon" className="shrink-0 rounded-xl" aria-label="Search harvests">
              <Search aria-hidden />
            </Button>
          </div>
        </div>
        <label className="grid min-w-0 gap-2 text-sm font-semibold">
          Category
          <select name="category" className={control} defaultValue={category}>
            <option value="">All categories</option>
            {categories.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-semibold">
          District
          <select key={String(Boolean(districts.data))} name="district" className={control} defaultValue={district}>
            <option value="">All districts</option>
            {(districts.data ?? (district ? [district] : [])).map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-semibold">
          Sort by
          <select name="sort" className={control} defaultValue={sort}>
            {Object.entries(sortOptions).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </form>
      {districts.isError && <button className="mt-3 underline" onClick={() => districts.refetch()}>Retry loading districts</button>}
      <div className="my-6 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p role="status" className="text-muted-foreground">
          {isPending ? null : data ? `${data.total} open ${data.total === 1 ? "batch" : "batches"}` : "Couldn’t load harvests."}
        </p>
        {params.size > 0 && <Link href="/batches" className="font-semibold text-primary underline">Reset filters</Link>}
      </div>
      {isPending ? (
        <Skeleton layout="harvests" label="Loading harvests…" />
      ) : !data ? (
        <Button onClick={() => refetch()}>Try again</Button>
      ) : !data.batches.length ? (
        <div className="py-14 text-center">
          <Sprout className="mx-auto size-10 text-primary" aria-hidden />
          <h2 className="mt-4 text-2xl">{data.total ? "This page is empty" : "No matching harvests"}</h2>
          <p className="mt-2 mb-6 text-muted-foreground">Try a different crop or explore other districts.</p>
          <Button asChild><Link href={data.total ? marketplaceHref(filters) : "/batches"}>
            {data.total ? "Go to first page" : "Browse all harvests"}
          </Link></Button>
        </div>
      ) : (
        <>
          <h2 className="sr-only">Matching harvests</h2>
          <ul className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.batches.map(batch => <li key={batch._id}><BatchCard batch={batch} /></li>)}
          </ul>
          {data.totalPages > 1 && (
            <nav aria-label="Harvest pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <Button variant="outline" className="max-sm:size-11 max-sm:p-0 sm:px-3" disabled={page === 1}
                onClick={() => router.push(marketplaceHref(filters, page - 1))}>
                <ChevronLeft aria-hidden className="sm:hidden" /><span className="max-sm:sr-only">Previous</span>
              </Button>
              {Array.from({ length: Math.min(5, data.totalPages) }, (_, i) =>
                Math.max(1, Math.min(page - 2, data.totalPages - 4)) + i
              ).map(number => (
                <Button asChild key={number} size="icon"
                  className={Math.abs(number - page) > 1 ? "max-sm:hidden" : undefined} variant={page === number ? "default" : "outline"}>
                  <Link href={marketplaceHref(filters, number)} aria-current={page === number ? "page" : undefined}>
                    {number}
                  </Link>
                </Button>
              ))}
              <Button variant="outline" className="max-sm:size-11 max-sm:p-0 sm:px-3" disabled={page === data.totalPages}
                onClick={() => router.push(marketplaceHref(filters, page + 1))}>
                <ChevronRight aria-hidden className="sm:hidden" /><span className="max-sm:sr-only">Next</span>
              </Button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
