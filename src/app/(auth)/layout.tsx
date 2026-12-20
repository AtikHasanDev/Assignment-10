import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Sprout } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh md:grid-cols-[43%_1fr] xl:grid-cols-2">
      <div className="relative h-36 overflow-hidden bg-amber-100 md:sticky md:top-0 md:h-dvh">
        <Image src="/harvest.png" alt="" fill preload sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-[center_54%] md:object-center" />
        <Link href="/" className="absolute top-5 left-5 flex items-center gap-2 rounded-full bg-background px-4 py-2 font-heading text-xl font-extrabold tracking-tight text-primary md:top-8 md:left-8">
          <Sprout aria-hidden strokeWidth={2.5} /> KrishiHaat
        </Link>
      </div>
      <section className="flex min-w-0 items-center justify-center px-6 py-9 md:px-10">
        <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
      </section>
    </main>
  );
}
