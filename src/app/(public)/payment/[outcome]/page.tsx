import { notFound } from "next/navigation";
import { PaymentResult } from "./payment-result";

export const metadata = { title: "Payment status | KrishiHaat", robots: { index: false } };

export default async function PaymentPage({ params, searchParams }: {
  params: Promise<{ outcome: string }>;
  searchParams: Promise<{ tranId?: string | string[] }>;
}) {
  const { outcome } = await params;
  if (!["success", "fail", "cancel", "refund-pending"].includes(outcome)) notFound();
  const { tranId } = await searchParams;
  return <PaymentResult path={outcome} id={typeof tranId === "string" ? tranId : ""} />;
}
