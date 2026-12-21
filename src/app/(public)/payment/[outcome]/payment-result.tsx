"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, CircleX, Clock, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { paymentOutcome, refundMessage, transactionId, type BuyerOrder } from "@/lib/checkout";
import { useAuth } from "@/providers/auth-provider";

const messages = {
  paid: [CircleCheck, "Payment successful", "Your payment has been verified. Track your harvest in My Orders."],
  pending: [Clock, "Awaiting confirmation", "We’re waiting for the payment result. Please check again before making another payment."],
  refund: [RotateCcw, "Refund pending", "We received your payment but couldn’t fulfil this order. Your refund is pending. Don’t pay again. Keep the transaction ID below for follow-up."],
  fail: [CircleX, "Payment failed", "No payment was collected. Return to the batch to try again."],
  cancel: [CircleX, "Payment cancelled", "You weren’t charged. Return to the batch whenever you’re ready."],
} as const;

export function PaymentResult({ path, id }: { path: string; id: string }) {
  const { api } = useAuth();
  const valid = transactionId.test(id);
  const { data: order, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["order", id], enabled: valid, staleTime: 0,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<BuyerOrder>("/api/orders/" + id, { signal });
      if (data.tranId !== id) throw new Error("Transaction mismatch");
      return data;
    },
    refetchInterval: query => query.state.data?.status === "pending" && query.state.dataUpdateCount < 6 ? 5000 : false,
  });
  const outcome = order ? paymentOutcome(order, path) : "pending";
  const [Icon, heading, detail] = messages[outcome];
  const title = outcome === "refund" ? refundMessage(order?.paymentIssue) : heading;
  const announced = useRef("");
  useEffect(() => {
    if (valid && (!order || isFetching || isError)) return;
    const notice = valid ? outcome : "invalid";
    const key = id + ":" + notice;
    if (announced.current === key) return;
    announced.current = key;
    const options = { id: "payment-result", duration: 6000 };
    if (!valid) toast.error("Missing or invalid transaction ID", options);
    else if (outcome === "paid") toast.success(title, options);
    else if (outcome === "refund") toast.warning(title, options);
    else if (outcome === "fail") toast.error(title, options);
    else toast.info(title, options);
  }, [id, valid, order, isFetching, isError, outcome, title]);
  const retry = outcome === "cancel" || outcome === "fail";

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 py-16 text-center" aria-live="polite">
      {order && !isError ? (
        <>
          <Icon aria-hidden className={`mx-auto mb-5 size-14 ${retry ? "text-destructive" : outcome === "paid" ? "text-primary" : "text-amber-700"}`} />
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
        {outcome === "refund" && (
          <Button asChild><Link href="/dashboard/user/payments">Payment history</Link></Button>
        )}
        {retry && order && !isError && <Button asChild><Link href={"/batches/" + order.batchId}>Back to batch</Link></Button>}
        {valid && (outcome === "pending" || isError) && !isPending && (
          <Button disabled={isFetching} onClick={() => refetch()}>Check again</Button>
        )}
        <Button variant={outcome === "paid" ? "default" : "outline"} asChild>
          <Link href="/dashboard/user/orders">My Orders</Link>
        </Button>
      </div>
    </main>
  );
}
