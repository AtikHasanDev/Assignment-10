"use client";

import { AuthProvider } from "@/providers/auth-provider";
import { MotionConfig } from "motion/react";
import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";

function Notifications() {
  const { resolvedTheme } = useTheme();
  return <Toaster theme={resolvedTheme === "dark" ? "dark" : "light"} position="top-right" richColors closeButton />;
}

export function UIProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="krishihaat-theme">
        <AuthProvider>{children}</AuthProvider>
        <Notifications />
      </ThemeProvider>
    </MotionConfig>
  );
}
