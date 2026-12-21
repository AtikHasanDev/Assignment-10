"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { type Batch, harvestDate } from "@/lib/batches";

export function BatchCard({ batch }: { batch: Batch }) {
  const reduced = useReducedMotion();
  return (
    <motion.article
      whileHover={reduced ? undefined : { y: -5 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="relative aspect-[1.85] bg-secondary">
        <Image unoptimized fill src={batch.image} alt={batch.cropName} className="object-cover" />
        <span className="absolute top-4 left-4 rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary">
          {batch.cropName}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="grow wrap-anywhere">
          <h3 className="text-xl">{batch.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{batch.farmName}</p>
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span className="flex items-center gap-1"><MapPin size={16} aria-hidden />{batch.district}</span>
          <time className="flex items-center gap-1" dateTime={batch.harvestDate}>
            <CalendarDays size={16} aria-hidden /><span className="sr-only">Harvest date </span>
            {harvestDate.format(new Date(batch.harvestDate))}
          </time>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm text-primary">
          <span><strong className="text-xl">৳{batch.pricePerKg}</strong> / kg</span>
          {batch.availableKg > 0 ? batch.availableKg + " kg available" :
            <span className="rounded-full bg-accent px-3 py-1 font-semibold text-accent-foreground">Sold Out</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {batch.availableKg <= 0 && <Button variant="outline" className="grow px-3" disabled>Pre-order</Button>}
          <Button asChild className="grow px-3">
            <Link href={`/batches/${batch._id}`}>View Details<span className="sr-only"> for {batch.title}</span></Link>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
