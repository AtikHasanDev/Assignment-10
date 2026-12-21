"use client";

import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

type Guide = {
  storage: string[];
  recipes: { name: string; ingredients: string; method: string }[];
};

function message(error: unknown) {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 429) return "Request limit reached. Please wait a little before trying again.";
  if (status === 404) return "This harvest is no longer available.";
  return "Gemini couldn’t prepare your tips. Please try again later.";
}

export function KitchenTips({ batchId }: { batchId: string }) {
  const { user, api } = useAuth();
  const tips = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<Guide>("/api/ai/kitchen-tips", { batchId }, { timeout: 50000 });
      return data;
    },
    onSuccess: () => toast.success("Storage tips and recipes are ready."),
    onError: error => toast.error(message(error)),
  });

  if (user?.role !== "user") return null;

  return (
    <section className="col-span-full min-w-0 rounded-2xl border bg-secondary p-4 text-sm wrap-anywhere sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg text-primary">
            <Sparkles aria-hidden className="mr-2 inline size-5" />Storage tips and recipes
          </h3>
          <p className="mt-1 text-muted-foreground">Gemini uses only the crop name and category.</p>
        </div>
        {tips.data ? (
          <Button variant="outline" onClick={() => tips.reset()}>Dismiss tips</Button>
        ) : (
          <Button disabled={tips.isPending} onClick={() => tips.mutate()}>
            {tips.isPending ? "Preparing tips…" : tips.isError ? "Try again" : "Get Gemini tips"}
          </Button>
        )}
      </div>
      {tips.isPending && <p role="status" className="mt-3">Finding storage tips and two recipe ideas…</p>}
      {tips.isError && <p role="alert" className="mt-3 text-destructive">{message(tips.error)}</p>}
      {tips.data && (
        <div className="mt-5 grid gap-4 leading-relaxed md:grid-cols-2">
          <div className="md:col-span-2">
            <h4 className="font-semibold text-primary">How to store it</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {tips.data.storage.map((tip, i) => <li key={i}>{tip}</li>)}
            </ul>
          </div>
          {tips.data.recipes.map((recipe, i) => (
            <div key={i} className="space-y-2 rounded-xl bg-card p-4">
              <h4 className="text-base font-semibold text-primary">{recipe.name}</h4>
              <p><strong>Ingredients</strong> · {recipe.ingredients}</p>
              <p>{recipe.method}</p>
            </div>
          ))}
          <p className="text-xs text-muted-foreground md:col-span-2">AI suggestions can be inaccurate. Check food safety and allergens before cooking.</p>
        </div>
      )}
    </section>
  );
}
