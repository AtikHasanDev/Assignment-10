"use client";

import { PageError } from "@/components/ui/page-error";

export default function DashboardError({ retry }: { retry: () => void }) {
  return <PageError retry={retry} dashboard />;
}
