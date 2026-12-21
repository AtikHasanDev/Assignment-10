"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { RefreshCw, Sprout } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PageError({ retry, dashboard = false }: { retry: () => void; dashboard?: boolean }) {
  useEffect(() => {
    toast.error("Couldn’t load this page. Please try again.", { id: "page-error" });
  }, []);
  return (
    <section className="grid min-h-[55dvh] flex-1 place-items-center px-4 py-14 text-center">
      <div role="alert">
        <Sprout aria-hidden className="mx-auto mb-5 size-16 rounded-full bg-secondary p-3 text-primary" />
        <h1 className="text-3xl text-primary">{dashboard ? "This dashboard page couldn’t load" : "We couldn’t load this page"}</h1>
        <p className="mt-3 text-muted-foreground">Please try again in a moment.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => retry()}><RefreshCw aria-hidden />Try again</Button>
          <Button variant="outline" asChild><Link href="/">Back to Home</Link></Button>
        </div>
      </div>
    </section>
  );
}
