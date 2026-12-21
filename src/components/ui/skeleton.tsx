type Layout = "rows" | "metrics" | "harvests" | "crops" | "details";

const grid = {
  rows: "gap-3",
  metrics: "gap-4 sm:grid-cols-2 xl:grid-cols-4",
  harvests: "gap-6 sm:grid-cols-2 lg:grid-cols-3",
  crops: "grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5",
  details: "gap-8 lg:grid-cols-2",
};

export function Skeleton({ label, layout = "rows" }: { label: string; layout?: Layout }) {
  const count = { rows: 4, metrics: 4, harvests: 6, crops: 5, details: 1 }[layout];
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden className={"grid motion-safe:animate-pulse " + grid[layout]}>
        {layout === "details" && <div className="aspect-[4/3] rounded-3xl bg-secondary" />}
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className={layout === "crops" ? "" : "overflow-hidden rounded-2xl border bg-card"}>
            {layout === "harvests" && <div className="h-48 bg-secondary" />}
            {layout === "crops" ? <div className="aspect-square rounded-2xl bg-secondary" /> : (
              <div className="flex items-center gap-4 p-5">
                {layout === "rows" && <div className="size-14 rounded-xl bg-secondary" />}
                <div className="flex-1 space-y-4">
                  <div className="h-4 w-2/3 rounded bg-secondary" />
                  <div className="h-3 w-1/2 rounded bg-muted" />
                  {layout !== "rows" && <div className="h-8 w-1/3 rounded-lg bg-secondary" />}
                  {(layout === "details" || layout === "harvests") && (
                    <>
                      <div className="h-16 rounded-xl bg-muted" />
                      <div className="h-11 rounded-full bg-secondary" />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
