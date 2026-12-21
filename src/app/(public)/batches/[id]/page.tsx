import { KitchenTips } from "@/components/kitchen-tips";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiUrl } from "@/lib/api";
import { PreOrder } from "./pre-order";
import { quote, type OrderBatch } from "@/lib/preorder";
import { harvestDate } from "@/lib/batches";

type Details = OrderBatch & {
  description: string;
  category: string;
  operatorName: string;
};

export default async function BatchDetails({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ kg?: string | string[] }>;
}) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  const response = await fetch(`${apiUrl}/api/batches/${id}`, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error("Could not load harvest details");
  const batch: Details = await response.json();
  const { kg } = await searchParams;
  const initialKg = typeof kg === "string" && quote(batch, kg) ? kg : String(batch.minOrderKg);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <Link href="/batches" className="text-primary underline">All harvests</Link>
      <article className="mt-6 grid gap-6 wrap-anywhere md:grid-cols-2 md:gap-8">
        <div className="contents md:block">
          <Image unoptimized src={batch.image} width={800} height={600} alt={batch.cropName}
          className="aspect-[4/3] w-full rounded-2xl object-cover" />
          <div className="order-last rounded-2xl bg-secondary md:mt-5 p-5">
            <h2 className="text-xl text-primary">{batch.farmName}</h2>
            <p className="mt-1 text-muted-foreground">Operated by {batch.operatorName} · {batch.district}</p>
          </div>
        </div>
        <div>
          <p className="text-primary">{batch.category} · {batch.cropName}</p>
          <h1 className="my-4 text-3xl text-primary sm:text-4xl">{batch.title}</h1>
          <p>{batch.description}</p>
          <p className="my-5 text-xl font-bold text-primary">৳{batch.pricePerKg} / kg</p>
          <dl className="divide-y">
            {[
              ["Harvest date", harvestDate.format(new Date(batch.harvestDate))],
              ["Minimum order", batch.minOrderKg + " kg"],
              ["Delivery charge", "৳" + batch.deliveryCharge],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-2">
                <dt className="text-muted-foreground">{label}</dt><dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
          <PreOrder key={id + initialKg} batch={batch} initialKg={initialKg} />
        </div>
        <KitchenTips key={id} batchId={id} />
      </article>
    </main>
  );
}
