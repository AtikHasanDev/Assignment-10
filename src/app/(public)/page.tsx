"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Sprout } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [expanded, setExpanded] = useState(false);

  return (
    <main className="relative isolate grid min-h-[calc(100dvh-4.5rem)] place-items-center overflow-hidden px-6 pt-12 pb-[25vh] text-center">
      <motion.div
        initial={{ y: 12 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <Badge><Sprout size={16} aria-hidden /> Coming soon</Badge>
        <h1 className="mt-5 text-5xl font-extrabold tracking-tighter text-primary sm:text-8xl">
          KrishiHaat
        </h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-pretty text-muted-foreground">
          Pre-order seasonal produce directly from farmer groups across Bangladesh.
        </p>
        <Button
          className="mt-7"
          aria-controls="steps"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          How it works
          {expanded ? <ArrowUp aria-hidden /> : <ArrowDown aria-hidden />}
        </Button>
        <p id="steps" hidden={!expanded} className="mx-auto mt-5 max-w-sm text-pretty">
          Choose a harvest, select how many kilograms you need, and pay online.
          The farmer group ships your order after harvest.
        </p>
      </motion.div>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 300"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 -z-10 h-[23vh] w-full"
      >
        <circle cx="720" cy="151" r="94" className="fill-accent" />
        <path fill="#c6db91" d="M0 60 Q430 50 1000 265 H0Z" />
        <path fill="#91ba67" d="M1440 26 Q790 70 320 300 H1440Z" />
        <path fill="#468454" d="M0 112 Q620 125 1080 300 H0Z" />
        <path className="fill-primary" d="M1440 116 Q920 132 560 300 H1440Z" />
      </svg>
    </main>
  );
}
