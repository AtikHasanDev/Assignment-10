import type { Batch } from "./batches";

export type OrderBatch = Batch & {
  minOrderKg: number;
  deliveryCharge: number;
  totalKg: number;
};

export function unavailableReason(batch: OrderBatch, role: string | undefined, now: number) {
  if (role && role !== "user") return "Only buyers can place orders.";
  if (batch.status !== "open") return "This batch is closed for pre-orders.";
  if (batch.availableKg <= 0) return "Sold out";
  if (batch.availableKg < batch.minOrderKg) return "Remaining stock is below the minimum order.";
  if (!(Date.parse(batch.harvestDate) > now)) return "The harvest date has arrived. Pre-orders are closed.";
  return "";
}

export function quote(batch: OrderBatch, value: string) {
  const kg = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(kg) || kg < batch.minOrderKg || kg > batch.availableKg) {
    return null;
  }
  const subtotal = kg * Math.round(batch.pricePerKg * 100);
  return { kg, subtotal: subtotal / 100, total: (subtotal + Math.round(batch.deliveryCharge * 100)) / 100 };
}
