import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/site/brand";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found | KrishiHaat" };

function Farm() {
  return (
    <svg viewBox="0 0 480 270" className="mx-auto w-full max-w-md" aria-hidden="true">
      <defs>
        <clipPath id="field">
          <path d="M20 196Q24 94 125 86C162-10 330-2 370 93Q455 111 460 196Q240 310 20 196Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#field)">
        <path fill="#e5f1dc" d="M0 0H480V270H0Z" />
        <circle fill="#fbb135" cx="317" cy="97" r="46" />
        <path fill="#fff" d="M95 111q4-15 24-14q20-36 46-4q22-4 29 18ZM291 67q8-13 22-10q13-22 35 0q15-2 20 10Z" />
        <path fill="#95bc69" d="M0 148Q100 98 226 165Q370 96 480 144V280H0Z" />
        <g stroke="#16492e" strokeWidth="4" strokeLinejoin="round">
          <path fill="#dc7243" d="M330 171v-44l30-24 30 24v44Z" />
          <path fill="#fff3cc" d="M318 129l42-35 42 35-9 5-33-27-33 27Z" />
          <path fill="#16492e" d="M351 170v-27h18v27Z" />
        </g>
        <path fill="#4e904b" d="M0 148Q159 139 261 189Q392 144 480 169V270H0Z" />
        <path fill="#14532d" d="M0 185Q137 154 247 207Q355 168 480 194V280H0Z" />
        <g stroke="#82b764" strokeWidth="7" fill="none">
          <path d="M230 256Q137 186 12 191M132 253Q87 209 22 211M274 260Q322 211 459 193M375 253Q388 233 458 217" />
        </g>
        <path fill="#ffdc8c" d="M348 158C365 189 235 174 315 211Q366 236 334 273H202C361 208 171 193 313 172Q343 168 348 158Z" />
      </g>
      <g transform="rotate(-5 177 140)" stroke="#513e29" strokeWidth="5" strokeLinejoin="round">
        <path fill="#ad7447" d="M166 72h20v147h-20z" />
        <path fill="#ffdc8c" d="M89 92H244l34 38-34 38H89Z" />
        <path strokeLinecap="round" d="M102 106h10m-10 48h10m117-48h8m-8 48h8" />
        <text x="174" y="149" textAnchor="middle" fontSize="54" fontWeight="800" stroke="none" fill="#513e29">404</text>
      </g>
      <path fill="#6da64b" d="M185 223q-32-4-41-39q38 4 41 39q3-33 37-40q-1 34-37 40Z" />
      <path d="M196 61q7-5 14 3q5-10 14-8m8-16q5-3 10 2q4-7 11-6" fill="none" stroke="#14532d" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10 text-center">
      <div>
        <Brand />
        <Farm />
        <h1 className="mt-3 text-3xl text-primary sm:text-5xl"><span className="sr-only">404 · </span>Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">This link may be out of date. Head home or see what’s ready for pre-order.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild><Link href="/"><ArrowLeft aria-hidden />Back to Home</Link></Button>
          <Button variant="outline" asChild><Link href="/batches">Browse harvests</Link></Button>
        </div>
      </div>
    </main>
  );
}
