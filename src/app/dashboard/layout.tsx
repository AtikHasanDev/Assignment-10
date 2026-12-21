"use client";
import { Skeleton } from "@/components/ui/skeleton";

import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/providers/auth-provider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, pending, logout } = useAuth();
  if (pending || !user) return <Skeleton label="Loading dashboard…" />;
  return (
    <DashboardShell account={{ ...user, role: user.role ?? "user" }} logout={logout}>
      {children}
    </DashboardShell>
  );
}
