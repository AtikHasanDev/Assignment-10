"use client";

import { toast } from "sonner";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

type Props = { cropId: string; district: string; onInsert: (text: string) => void };

export function DescriptionWriter({ cropId, district, onInsert }: Props) {
  const { api } = useAuth();
  const [notes, setNotes] = useState("");
  const draft = useMutation({
    onSuccess: () => toast.success("Draft ready for review."),
    onError: error => toast.error(isAxiosError(error) && error.response?.status === 429
      ? "Draft limit reached. Try again later." : "Couldn’t generate a draft. You can still write your own."),
    mutationFn: async () => {
      const { data } = await api.post<{ description: string }>("/api/ai/batch-description",
        { cropId, district, notes: notes.trim() }, { timeout: 50000 });
      return data.description;
    },
  });
  const status = isAxiosError(draft.error) ? draft.error.response?.status : undefined;
  const ready = !!cropId && !!district;
  return (
    <details className="rounded-xl bg-secondary p-4 sm:col-span-2">
      <summary className="cursor-pointer font-semibold text-primary">
        <Sparkles size={16} className="mr-2 inline" aria-hidden />Draft a description with Gemini
      </summary>
      <p className="my-3 font-normal">Gemini receives the crop, category, district and notes below. Leave out personal details.</p>
      <label>Harvest notes (optional)
        <textarea rows={2} maxLength={400} value={notes} disabled={draft.isPending}
          className="mt-1 block w-full rounded-lg border bg-card p-3 font-normal"
          placeholder="Variety, ripeness or packaging"
          onChange={event => { setNotes(event.target.value); draft.reset(); }} />
      </label>
      <Button type="button" size="sm" className="mt-3" disabled={!ready || draft.isPending} onClick={() => draft.mutate()}>
        {draft.isPending ? "Writing draft…" : draft.data ? "Generate another draft" : "Generate draft"}
      </Button>
      {!ready && <p className="mt-2">Choose a crop and district first.</p>}
      {draft.isError && <p role="alert" className="mt-3">
        {status === 429 ? "Request limit reached. Please try again later or write your own description."
          : status === 404 ? "This crop is unavailable. Refresh the crop list and try again."
          : status === 403 ? "Only verified operators can generate drafts."
          : "Gemini couldn’t write a draft. Please try again or enter your description manually."}
      </p>}
      {draft.data && <div className="mt-4 rounded-lg bg-card p-4" aria-live="polite">
        <p className="font-semibold">Review the draft for accuracy</p>
        <p className="my-3 font-normal whitespace-pre-line wrap-anywhere">{draft.data}</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={() => { onInsert(draft.data); draft.reset(); }}>Replace description</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => draft.reset()}>Discard</Button>
        </div>
      </div>}
    </details>
  );
}
