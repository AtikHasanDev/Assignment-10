import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import type { BuyerOrder } from "@/lib/checkout";

export function useBuyerOrders(status = "") {
  const { api, user } = useAuth();
  return useQuery({
    queryKey: ["orders", user?.email, status],
    staleTime: 0,
    queryFn: async ({ signal }) => (await api.get<BuyerOrder[]>("/api/orders", {
      signal, params: { status: status || undefined },
    })).data,
  });
}
