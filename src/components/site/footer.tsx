import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Brand } from "./brand";
import { categories, navigation } from "./navigation";

const shareUrl = encodeURIComponent(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
const social = [
  { label: "X", href: "https://twitter.com/intent/tweet?url=" + shareUrl,
    path: "M18.9 2H22l-7.2 8.2L23.3 22h-6.7l-5.3-7-6.1 7H2l7.8-8.9L1.6 2h6.9l4.8 6.4L18.9 2Zm-1.2 18h1.9L7.5 3.9h-2L17.7 20Z" },
  { label: "Facebook", href: "https://www.facebook.com/sharer/sharer.php?u=" + shareUrl,
    path: "M14 22V13h3l.5-3.5H14V7c0-1 .3-1.7 1.8-1.7H18V2.2c-.5-.1-1.7-.2-3-.2-3 0-5 1.8-5 5.1v2.4H7V13h3v9Z" },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-[#103e29] text-sm text-green-50/85">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 py-12 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div className="col-span-2 lg:col-span-1">
            <Brand className="text-white [&_svg]:rounded-full [&_svg]:ring-1 [&_svg]:ring-white/30" />
            <p className="mt-4 max-w-64 leading-6">Pre-order the season’s harvest directly from farmer groups across Bangladesh.</p>
            <div className="mt-5 flex items-center gap-3">
              Share on
              {social.map(({ label, href, path }) => (
                <a key={label} aria-label={"Share on " + label} href={href} target="_blank" rel="noopener noreferrer"
                  className="grid size-10 place-items-center rounded-full border border-white/25 hover:bg-white/15">
                  <svg className="size-4 fill-white" viewBox="0 0 24 24" aria-hidden><path d={path} /></svg>
                </a>
              ))}
            </div>
          </div>
          <nav aria-label="Footer">
            <h2 className="mb-4 text-base text-white">Quick links</h2>
            {navigation.map(({ href, label }) => <Link key={href} className="block py-1.5 hover:underline" href={href}>{label}</Link>)}
          </nav>
          <nav aria-label="Crop categories">
            <h2 className="mb-4 text-base text-white">Categories</h2>
            {categories.map(category => (
              <Link key={category} className="block py-1.5 hover:underline"
                href={{ pathname: "/batches", query: { category } }}>{category}</Link>
            ))}
          </nav>
          <div className="col-span-2 lg:col-span-1">
            <h2 className="mb-5 text-base text-white">Contact <span className="text-xs font-normal text-green-100">(demo)</span></h2>
            <address className="grid gap-4 not-italic [&>*]:flex [&>*]:items-center [&>*]:gap-3 [&_svg]:size-4 [&_svg]:text-accent">
              <a href="mailto:hello@krishihaat.example.com"><Mail />hello@krishihaat.example.com</a>
              <span><Phone />+880 1XXX XXX XXX</span>
              <span><MapPin />Dhanmondi, Dhaka, Bangladesh</span>
            </address>
          </div>
        </div>
        <p className="border-t border-white/15 py-6 text-xs">© {new Date().getFullYear()} KrishiHaat. All rights reserved.</p>
      </div>
    </footer>
  );
}
