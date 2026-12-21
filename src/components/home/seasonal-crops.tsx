"use client";
import { Skeleton } from "@/components/ui/skeleton";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { publicApi } from "@/lib/api";
import { inSeason, months } from "@/lib/seasons";
import { Button } from "@/components/ui/button";

type Crop = {
  _id: string;
  name: string;
  image: string;
  season: string;
  isActive: boolean;
};

const localMonth = new Intl.DateTimeFormat("en", { month: "long", timeZone: "Asia/Dhaka" });

export function SeasonalCrops() {
  const [selected, setSelected] = useState("");
  const { data, isPending, refetch } = useQuery({
    queryKey: ["crops", "public"],
    queryFn: async ({ signal }) => (await publicApi.get<Crop[]>("/api/crops", { signal })).data,
  });
  const month = selected || (data ? localMonth.format() : "");
  const crops = data?.filter(crop => crop.isActive && inSeason(crop.season, month));

  return (
    <section aria-labelledby="season-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-8 lg:py-20">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
        <div>
          <h2 id="season-heading" className="text-3xl text-primary sm:text-4xl">Crops in Season</h2>
          <p className="mt-2 text-muted-foreground">Choose a crop to see open harvests across Bangladesh.</p>
        </div>
        {data && (
          <label className="flex items-center gap-3 font-medium">
            Month
            <select value={month} onChange={event => setSelected(event.target.value)}
              className="h-11 rounded-full border border-input bg-card px-4 text-primary focus-visible:outline-ring">
              {months.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
        )}
      </div>
      {isPending ? <Skeleton layout="crops" label="Loading the crop calendar…" /> : !crops ? (
        <Button onClick={() => refetch()}>Retry loading crops</Button>
      ) : (
        <div aria-live="polite">
          {!crops.length ? <p>No crops listed for {month}. Try another month.</p> : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6">
              {crops.map(crop => (
                <li key={crop._id}>
                  <Link href={{ pathname: "/batches", query: { search: crop.name } }}
                    className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary">
                      <Image unoptimized fill src={crop.image} alt=""
                        className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
                    </div>
                    <h3 className="mt-4 flex items-start justify-between gap-1 text-lg text-primary group-hover:underline">
                      {crop.name}<ArrowUpRight aria-hidden className="mt-1 size-5 shrink-0" />
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">{crop.season}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
