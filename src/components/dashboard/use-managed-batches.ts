"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import type { ManagedBatch } from "@/lib/batches";

export function useManagedBatches() {
  const { user, api } = useAuth();
  return useQuery({
    queryKey: ["batches", "operator", user?.email],
    enabled: user?.role === "operator",
    staleTime: 0,
    queryFn: async ({ signal }) =>
      (await api.get<ManagedBatch[]>("/api/operator/batches", { signal })).data,
  });
}
