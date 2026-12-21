"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { bdt, revenueYear, type Revenue } from "@/lib/dashboard";

const compact = new Intl.NumberFormat("en", { notation: "compact" });

export default function RevenueChart({ rows }: { rows: Revenue[] }) {
  const years = [...new Set(rows.map(row => row.month.slice(0, 4)))].sort().reverse();
  const [selected, setSelected] = useState("");
  const year = years.includes(selected) ? selected : years[0];
  const data = revenueYear(rows, year);
  return (
    <section className="mt-6 rounded-2xl border bg-card p-4 sm:p-6" aria-label="Admin revenue">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl text-primary">Monthly revenue</h2>
        {year && <select aria-label="Revenue year" className="rounded-lg border bg-card px-3 py-2"
          value={year} onChange={event => setSelected(event.target.value)}>
          {years.map(value => <option key={value}>{value}</option>)}
        </select>}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Gross payments in BDT, grouped by Bangladesh time. Includes payments awaiting refunds.</p>
      {!year ? <p className="py-12 text-center">No valid payments yet.</p> : (
        <>
          <div className="mt-6 h-72 min-w-0 text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} accessibilityLayer aria-label={"Monthly revenue in BDT for " + year}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={10} />
                <YAxis tickFormatter={value => compact.format(value)} tickLine={false} axisLine={false} width={48} />
                <Tooltip cursor={{ fill: "var(--secondary)" }} formatter={value => bdt.format(Number(value))}
                  contentStyle={{ background: "var(--card)", borderRadius: 12 }} />
                <Bar name="Revenue" dataKey="revenue" fill="var(--primary)" radius={[6, 6, 0, 0]}
                  maxBarSize={48} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-medium text-primary">View monthly figures for {year}</summary>
            <dl className="mt-3 grid gap-x-8 sm:grid-cols-2">
              {data.map(row => <div key={row.month} className="flex justify-between border-t py-2">
                <dt>{row.month}</dt><dd className="tabular-nums">{bdt.format(row.revenue)}</dd>
              </div>)}
            </dl>
          </details>
        </>
      )}
    </section>
  );
}
