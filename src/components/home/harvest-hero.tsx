"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sprout, Wheat } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import harvest from "../../../public/harvest.png";

export function HarvestHero() {
  const reduced = useReducedMotion();

  return (
    <section
      aria-labelledby="harvest-title"
      className="mx-auto grid max-w-7xl items-center gap-10 overflow-hidden px-4 py-12 sm:px-8 lg:min-h-[calc(100svh-4.5625rem)] md:grid-cols-[1.15fr_1fr] md:gap-8 md:py-16"
    >
      <motion.div
        initial={{ opacity: 0.85, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="text-center motion-reduce:transform-none! md:text-left"
      >
        <p className="flex items-center justify-center gap-2 text-xs font-bold tracking-[0.15em] text-primary uppercase md:justify-start">
          <Wheat className="size-5" aria-hidden />
          Grown in Bangladesh
        </p>
        <h1
          id="harvest-title"
          className="mt-5 max-w-[680px] bg-linear-to-r from-black to-[#666] dark:from-foreground dark:to-primary bg-clip-text text-[clamp(2.15rem,9vw,3.75rem)] leading-[1.08] font-extrabold tracking-[-0.055em] text-transparent md:text-[clamp(2.5rem,5.45vw,4.5rem)] forced-colors:text-current"
        >
          Pre-order your<br />
          harvest straight<br />
          from the farm
        </h1>
        <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-pretty text-muted-foreground md:mx-0 lg:text-lg">
          Reserve seasonal produce by the kilogram from local farmer groups.
          They ship your order after harvest.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
          <Button asChild className="h-12 px-5 duration-300 max-[400px]:w-full">
            <Link href="/batches">
              Browse Harvests <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 px-5 text-primary duration-300 max-[400px]:w-full">
            <Link href="/register">
              <Sprout aria-hidden /> Sell Your Harvest
            </Link>
          </Button>
        </div>
      </motion.div>
      <div className="relative mx-auto w-full max-w-[520px]">
        <div className="absolute -top-2 right-[8%] size-[29%] rounded-full bg-accent" />
        <div className="relative aspect-[1.12] overflow-hidden rounded-t-full rounded-b-3xl md:aspect-[0.88]">
          <Image
            src={harvest}
            alt="A farmer carrying mangoes through fields beside a village in Bangladesh"
            fill
            preload
            placeholder="blur"
            sizes="(min-width: 1200px) 520px, (min-width: 768px) 43vw, 100vw"
            className="object-cover object-[center_60%]"
          />
        </div>
      </div>
    </section>
  );
}
