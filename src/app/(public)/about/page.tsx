import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "About | KrishiHaat" };

export default function About() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="text-4xl text-primary">About KrishiHaat</h1>
      <p className="mt-5 text-lg leading-8">KrishiHaat connects households in Bangladesh with verified farmer groups. Pre-orders help growers plan how much to pick, pack and deliver.</p>
      <h2 className="mt-10 text-2xl">How it works</h2>
      <ol className="my-6 list-decimal space-y-4 pl-5">
        <li>Compare harvest dates, farm locations and prices per kilogram.</li>
        <li>Choose your quantity and enter your delivery address.</li>
        <li>Pay for your order and delivery through SSLCommerz.</li>
        <li>Track dispatch and delivery from your dashboard after harvest.</li>
      </ol>
      <Button asChild><Link href="/batches">Browse harvests</Link></Button>
    </main>
  );
}
