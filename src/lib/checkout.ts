export type BuyerOrder = {
  tranId: string;
  batchId: string;
  batchTitle: string;
  quantityKg: number;
  totalAmount: number;
  farmName: string;
  harvestDate: string;
  image: string;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "cancelled" | "failed";
  paymentIssue?: "sold_out" | "insufficient_stock" | "unavailable" | "failed" | "cancelled";
  paymentStatus: "paid" | "unpaid" | "refund_pending";
};

export const transactionId = /^[a-f0-9]{28}$/;

export function checkoutDestination(response: { GatewayPageURL: string; totalAmount: number }, expected: number) {
  if (response.totalAmount !== expected) throw new Error("Price changed");
  const url = new URL(response.GatewayPageURL);
  if (url.origin !== "https://sandbox.sslcommerz.com" || url.protocol !== "https:" || url.username || url.password) {
    throw new Error("Unexpected checkout destination");
  }
  return url.href;
}

// The callback path is a hint. Only the authenticated order can confirm payment.
export function paymentOutcome(order: Pick<BuyerOrder, "paymentStatus" | "status" | "paymentIssue">, path: string) {
  if (order.paymentStatus === "refund_pending") return "refund";
  if (order.paymentStatus === "paid") return "paid";
  if (order.status === "failed") {
    const cancelled = order.paymentIssue ? order.paymentIssue === "cancelled" : path === "cancel";
    return cancelled ? "cancel" : "fail";
  }
  return "pending";
}

export function refundMessage(issue: BuyerOrder["paymentIssue"]) {
  switch (issue) {
    case "sold_out": return "Sold out — refund pending";
    case "insufficient_stock": return "Not enough stock — refund pending";
    case "unavailable": return "Harvest unavailable — refund pending";
    default: return "Order cancelled — refund pending";
  }
}

export function checkoutError(status?: number) {
  switch (status) {
    case 400: return "Check your delivery details and quantity.";
    case 401: return "Please sign in again to continue.";
    case 403: return "Only buyers can place orders.";
    case 404:
    case 409: return "This harvest or quantity is no longer available. Refresh the batch before trying again.";
    case 503: return "Sandbox checkout is not configured yet. No order was placed.";
    default: return "We couldn’t open checkout. Check My Orders before trying again.";
  }
}

export type BuyerPayment = {
  _id: string;
  tranId: string;
  cropName: string;
  amount: number;
  cardType?: string;
  status: "VALID" | "FAILED" | "CANCELLED";
  createdAt: string;
};

export function paymentHistory(payments: BuyerPayment[], orders: BuyerOrder[] = []) {
  const byTransaction = new Map(orders.map(order => [order.tranId, order]));
  return payments.map(payment => {
    const order = byTransaction.get(payment.tranId);
    return {
      ...payment,
      batchTitle: order?.batchTitle,
      refundPending: payment.status === "VALID" && order?.paymentStatus === "refund_pending",
    };
  });
}

export type AdminPayment = BuyerPayment & { buyerEmail: string; operatorEmail: string };

export function transactionSummary(payments: AdminPayment[], status: string) {
  // Match the admin overview: gross VALID payments, summed in whole poisha.
  const poisha = payments.reduce((sum, payment) =>
    payment.status === "VALID" ? sum + Math.round(payment.amount * 100) : sum, 0);
  return {
    totalRevenue: poisha / 100,
    rows: status ? payments.filter(payment => payment.status === status) : payments,
  };
}
