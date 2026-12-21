import { useState } from "react";
import { toast } from "sonner";

// Keep the inline explanation available after the notification disappears.
export function useFormError(id: string) {
  const [error, setMessage] = useState("");
  function setError(message: string) {
    setMessage(message);
    if (message) toast.error(message, { id });
    else toast.dismiss(id);
  }
  return [error, setError] as const;
}
