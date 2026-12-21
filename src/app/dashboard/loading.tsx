import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="w-full">
      <div className="mb-6 h-9 w-48 rounded-xl bg-secondary" />
      <Skeleton label="Loading dashboard…" />
    </div>
  );
}
