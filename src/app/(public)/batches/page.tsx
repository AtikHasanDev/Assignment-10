import { Suspense } from "react";
import { HarvestList } from "./harvest-list";

export const metadata = { title: "Harvest Batches | KrishiHaat" };

export default function Batches() {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-8">
      <h1 className="mb-6 text-4xl text-primary">Harvest Batches</h1>
      <Suspense fallback={<p role="status">Loading harvests…</p>}><HarvestList /></Suspense>
    </main>
  );
}
