"use client";

import { AuthProvider } from "@/providers/auth-provider";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";

export function UIProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>{children}</AuthProvider>
      <Toaster position="top-right" richColors closeButton />
    </MotionConfig>
  );
}
