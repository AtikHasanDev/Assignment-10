import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiUrl } from "@/lib/api";
import { type Batch, harvestDate } from "@/lib/batches";

type Details = Batch & {
  description: string;
  category: string;
  operatorName: string;
  minOrderKg: number;
  deliveryCharge: number;
  totalKg: number;
};

export default async function BatchDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  const response = await fetch(`${apiUrl}/api/batches/${id}`, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error("Could not load harvest details");
  const batch: Details = await response.json();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12">
      <Link href="/batches" className="text-primary underline">All harvests</Link>
      <article className="mt-6 grid gap-8 md:grid-cols-2">
        <Image unoptimized src={batch.image} width={800} height={600} alt={batch.cropName}
          className="aspect-[4/3] w-full rounded-2xl object-cover" />
        <div>
          <p className="text-primary">{batch.category} · {batch.cropName}</p>
          <h1 className="my-4 text-4xl">{batch.title}</h1>
          <p>{batch.description}</p>
          <p className="my-5 text-xl font-bold text-primary">৳{batch.pricePerKg} / kg</p>
          <dl className="divide-y">
            {[
              ["Farm", batch.farmName],
              ["Operator", batch.operatorName],
              ["District", batch.district],
              ["Harvest date", harvestDate.format(new Date(batch.harvestDate))],
              ["Available", `${batch.availableKg} of ${batch.totalKg} kg`],
              ["Minimum order", batch.minOrderKg + " kg"],
              ["Delivery charge", "৳" + batch.deliveryCharge],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-2">
                <dt className="text-muted-foreground">{label}</dt><dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </article>
    </main>
  );
}
