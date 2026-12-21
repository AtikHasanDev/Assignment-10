export type Revenue = { month: string; revenue: number };

export const bdt = new Intl.NumberFormat("en-BD", {
  style: "currency", currency: "BDT", currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 0, maximumFractionDigits: 2,
});

export function revenueYear(rows: Revenue[], year: string) {
  const amounts = new Map(rows.map(row => [row.month, row.revenue]));
  return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    .map((month, index) => ({
      month,
      revenue: amounts.get(year + "-" + String(index + 1).padStart(2, "0")) ?? 0,
    }));
}
