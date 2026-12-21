import { Skeleton } from "@/components/ui/skeleton";
import { Suspense } from "react";
import { HarvestList } from "./harvest-list";

export const metadata = { title: "Harvest Batches | KrishiHaat" };

export default function Batches() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      <h1 className="mb-6 text-3xl text-primary sm:text-4xl">Harvest Batches</h1>
      <Suspense fallback={<Skeleton layout="harvests" label="Loading harvests…" />}><HarvestList /></Suspense>
    </main>
  );
}
