"use client";
import { useFormError } from "@/components/ui/use-form-error";

import { toast } from "sonner";
import Link from "next/link";
import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { checkoutDestination, checkoutError } from "@/lib/checkout";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { publicApi } from "@/lib/api";
import { quote, unavailableReason, type OrderBatch } from "@/lib/preorder";

const money = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });
const field = "mt-1 block w-full rounded-xl border border-input bg-card p-3 text-base font-normal read-only:bg-muted";
type Buyer = { name: string; email: string; phone?: string | null; address?: string | null; district?: string | null };

function DeliveryForm({ buyer, price, batchId, busy, setBusy }: {
  buyer: Buyer;
  price: ReturnType<typeof quote>;
  batchId: string;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const { api } = useAuth();
  const [error, setError] = useFormError("checkout-error");
  const [review, setReview] = useState<string[]>([]);
  async function checkout() {
    if (busy || !price) return;
    setBusy(true);
    setError("");
    try {
      const [buyerPhone, deliveryAddress, deliveryDistrict, deliveryPostcode] = review;
      const { data } = await api.post("/api/orders", {
        batchId, quantityKg: price.kg, buyerPhone, deliveryAddress, deliveryDistrict, deliveryPostcode,
      }, { timeout: 30000 });
      if (data?.totalAmount !== price.total) {
        setError("The price changed. Refresh this batch to review the new total before paying.");
        setBusy(false);
        return;
      }
      const destination = checkoutDestination(data, price.total);
      toast.info("Order created. Opening SSLCommerz for payment…", { id: "checkout" });
      window.location.assign(destination);
    } catch (error) {
      setError(checkoutError(isAxiosError(error) ? error.response?.status : undefined));
      setBusy(false);
    }
  }
  const districts = useQuery({
    queryKey: ["districts"], staleTime: Infinity,
    queryFn: async () => (await publicApi.get<string[]>("/api/districts")).data,
  });

  return (
    <form className="mt-6 grid gap-4 text-sm font-medium" onSubmit={event => {
      event.preventDefault();
      if (!price || busy || review.length) return;
      const fields = new FormData(event.currentTarget);
      setReview(["phone", "address", "district", "postcode"].map(key => String(fields.get(key)).trim()));
    }}>
      <h2 className="text-xl">Delivery details</h2>
      <fieldset className={review.length ? "hidden" : "grid min-w-0 gap-4"}>
        <label>Name<input className={field} value={buyer.name} readOnly /></label>
        <label>Email<input className={field} value={buyer.email} readOnly /></label>
        <label>Phone
          <input className={field} name="phone" type="tel" autoComplete="tel" required
            defaultValue={buyer.phone ?? ""} pattern="(?:\+?88)?01[3-9][0-9]{8}"
            placeholder="01XXXXXXXXX" title="Enter a Bangladesh mobile number" />
        </label>
        <label>Delivery district
          <select key={districts.data ? "ready" : "waiting"} className={field} name="district"
            required defaultValue={buyer.district ?? ""} disabled={!districts.data}>
            <option value="">Choose a district</option>
            {districts.data?.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        {districts.isError && <Button type="button" variant="outline" onClick={() => districts.refetch()}>Retry districts</Button>}
        <label>Delivery postcode
          <input className={field} name="postcode" inputMode="numeric" autoComplete="postal-code"
            required pattern="[0-9]{4}" maxLength={4} title="Enter a four-digit postcode" placeholder="1000" />
        </label>
        <label>Delivery address
          <textarea name="address" required className={field} autoComplete="street-address"
            defaultValue={buyer.address ?? ""} maxLength={500}
            onChange={event => event.target.setCustomValidity(event.target.value.trim() ? "" : "Enter your delivery address.")} />
        </label>
        <Button type="submit" disabled={!districts.data || !price}>Review pre-order</Button>
      </fieldset>
      {review.length > 0 && (
        <div className="space-y-3 rounded-xl bg-secondary p-5 wrap-anywhere" role="status">
          <p>{buyer.name} · {buyer.email}</p>
          <p>{review.join(", ")}</p>
          <p>Continue to SSLCommerz sandbox to complete your test payment.</p>
          <Button type="button" className="w-full" disabled={busy || !price} onClick={checkout}>
            {busy ? "Opening checkout…" : price ? "Pay ৳" + money.format(price.total) : "Check quantity"}
          </Button>
          {error && <div role="alert" className="text-destructive">
            <p>{error}</p>
            <Link href="/dashboard/user/orders" className="underline">My Orders</Link>
          </div>}
          <Button type="button" variant="outline" disabled={busy} onClick={() => { setReview([]); setError(""); }}>Edit delivery details</Button>
        </div>
      )}
    </form>
  );
}

export function PreOrder({ batch, initialKg }: { batch: OrderBatch; initialKg: string }) {
  const { user, pending } = useAuth();
  const [quantity, setQuantity] = useState(initialKg);
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const update = () => setNow(Date.now());
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      update();
      const remaining = Date.parse(batch.harvestDate) - Date.now();
      if (remaining > 0) timer = setTimeout(schedule, Math.min(remaining, 86_400_000));
    }
    schedule();
    return () => clearTimeout(timer);
  }, [batch.harvestDate]);
  const reason = unavailableReason(batch, user?.role ?? undefined, now);
  const price = quote(batch, quantity);
  const waiting = pending || !now;
  const login = { pathname: "/login", query: { returnTo: "/batches/" + batch._id + "?kg=" + (price?.kg ?? batch.minOrderKg) } };

  return (
    <section aria-label="Pre-order" className="mt-5">
      <label className="block text-sm font-semibold">
        {batch.availableKg} of {batch.totalKg} kg available
        <progress className="mt-2 block h-3 w-full accent-primary" value={batch.availableKg} max={batch.totalKg} />
      </label>
      {waiting || reason ? (
        <div className="mt-5 space-y-2">
          <Button className="w-full" disabled>Pre-order Now</Button>
          <p role="status">{waiting ? "Checking availability…" : reason}</p>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="kg" className="font-semibold">Quantity (kg)</label>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" aria-label="Decrease quantity"
                disabled={busy || !price || price.kg <= batch.minOrderKg} onClick={() => setQuantity(String(Number(quantity) - 1))}><Minus /></Button>
              <input disabled={busy} id="kg" className="h-11 w-24 rounded-xl border border-input bg-card text-center"
                type="number" inputMode="numeric" min={batch.minOrderKg} max={batch.availableKg} step={1}
                value={quantity} onChange={event => setQuantity(event.target.value)} aria-invalid={!price}
                aria-describedby={price ? undefined : "kg-error"} />
              <Button variant="outline" size="icon" aria-label="Increase quantity"
                disabled={busy || !price || price.kg >= batch.availableKg} onClick={() => setQuantity(String(Number(quantity) + 1))}><Plus /></Button>
            </div>
          </div>
          <div aria-live="polite" className="my-5">
            {price ? (
              <div className="space-y-2 rounded-2xl bg-secondary p-5">
                <p className="flex justify-between"><span>{price.kg} kg × ৳{batch.pricePerKg}</span>৳{money.format(price.subtotal)}</p>
                <p className="flex justify-between"><span>Delivery</span>৳{money.format(batch.deliveryCharge)}</p>
                <p className="flex justify-between border-t border-primary/20 pt-3 text-xl font-bold text-primary">
                  <span>Total</span>৳{money.format(price.total)}
                </p>
              </div>
            ) : <p id="kg-error" className="text-destructive">Enter a whole number from {batch.minOrderKg} to {batch.availableKg} kg.</p>}
          </div>
          {!user && price ? (
            <Button className="w-full" asChild><Link href={login}>Pre-order Now</Link></Button>
          ) : user && expanded ? (
            <DeliveryForm buyer={user} price={price} batchId={batch._id} busy={busy} setBusy={setBusy} />
          ) : (
            <Button className="w-full" disabled={!price} onClick={() => setExpanded(true)}>Pre-order Now</Button>
          )}
        </>
      )}
    </section>
  );
}
