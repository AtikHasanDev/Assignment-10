"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";

export function UIProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster position="top-right" richColors closeButton />
    </MotionConfig>
  );
}
