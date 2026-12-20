import Image from "next/image";
import { Brand } from "@/components/site/brand";
import { Suspense } from "react";


export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh md:grid-cols-[43%_1fr] xl:grid-cols-2">
      <div className="relative h-36 overflow-hidden bg-amber-100 md:sticky md:top-0 md:h-dvh">
        <div className="relative size-full">
          <Image src="/harvest.png" alt="" fill preload sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-[center_54%] md:object-center" />
        </div>
        <Brand className="absolute top-5 left-5 rounded-full bg-background py-1 pr-4 pl-1 md:top-8 md:left-8" />
      </div>
      <section className="flex min-w-0 items-center justify-center px-6 py-9 md:px-10">
        <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
      </section>
    </main>
  );
}
