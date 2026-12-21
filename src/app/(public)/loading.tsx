import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-8">
      <Skeleton label="Loading page…" layout="details" />
    </div>
  );
}
