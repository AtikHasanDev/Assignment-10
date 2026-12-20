import Link from "next/link";
import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="KrishiHaat home" className={cn(
      "inline-flex shrink-0 items-center gap-2 font-heading text-[1.35rem] font-extrabold tracking-tight text-primary",
      className,
    )}>
      <svg aria-hidden="true" viewBox="0 0 40 40" className="size-10">
        <circle cx="20" cy="20" r="20" fill="#14532d" />
        <circle cx="20" cy="14" r="7" fill="#ffbd44" />
        <path d="M4 20Q19 17 32 31M6 25Q16 24 25 35M19 22Q27 18 36 20M26 26Q30 24 34 25" fill="none" stroke="#fafaf5" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span>KrishiHaat</span>
    </Link>
  );
}
