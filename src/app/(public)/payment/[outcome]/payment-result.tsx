"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, CircleX, Clock, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { paymentOutcome, transactionId, type BuyerOrder } from "@/lib/checkout";
import { useAuth } from "@/providers/auth-provider";

const messages = {
  paid: [CircleCheck, "Payment successful", "Your payment has been verified. Track your harvest in My Orders."],
  pending: [Clock, "Awaiting confirmation", "We’re waiting for the payment result. Please check again before making another payment."],
  refund: [RotateCcw, "Refund pending", "Your payment was received, but the order was cancelled. A refund is pending."],
  fail: [CircleX, "Payment failed", "No payment was recorded for this order. You can return to the batch and try again."],
  cancel: [CircleX, "Payment cancelled", "No payment was recorded for this order. You can return to the batch when you’re ready."],
} as const;

export function PaymentResult({ path, id }: { path: string; id: string }) {
  const { api } = useAuth();
  const valid = transactionId.test(id);
  const { data: order, isPending, isFetching, refetch } = useQuery({
    queryKey: ["order", id], enabled: valid, staleTime: 0,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<BuyerOrder>("/api/orders/" + id, { signal });
      if (data.tranId !== id) throw new Error("Transaction mismatch");
      return data;
    },
    refetchInterval: query => query.state.data?.status === "pending" && query.state.dataUpdateCount < 6 ? 5000 : false,
  });
  const outcome = order ? paymentOutcome(order, path) : "pending";
  const [Icon, title, detail] = messages[outcome];
  const retry = outcome === "cancel" || outcome === "fail";

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 py-16 text-center" aria-live="polite">
      {order ? (
        <>
          <Icon aria-hidden className={`mx-auto mb-5 size-14 ${retry ? "text-destructive" : "text-primary"}`} />
          <h1 className="text-3xl">{title}</h1>
          <p className="mt-3 text-muted-foreground">{detail}</p>
          <dl className="my-7 divide-y rounded-2xl border bg-card px-5 text-left">
            {[
              ["Harvest", order.batchTitle], ["Quantity", order.quantityKg + " kg"],
              ["Order total", "৳" + order.totalAmount.toFixed(2)], ["Transaction ID", order.tranId],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-2 py-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : <h1 className="mb-6 text-2xl">{!valid ? "Missing or invalid transaction ID" :
        isPending ? "Checking payment…" : "We couldn’t verify this order."}</h1>}
      <div className="flex flex-wrap justify-center gap-3">
        {retry && order && <Button asChild><Link href={"/batches/" + order.batchId}>Back to batch</Link></Button>}
        {valid && outcome === "pending" && !isPending && (
          <Button disabled={isFetching} onClick={() => refetch()}>Check again</Button>
        )}
        <Button variant={outcome === "paid" ? "default" : "outline"} asChild>
          <Link href="/dashboard/user/orders">My Orders</Link>
        </Button>
      </div>
    </main>
  );
}
