"use client";

import { ThemeSlider } from "@/components/ui/theme-slider";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  CirclePlus, CreditCard, House, LayoutDashboard, Layers, LogOut, Menu,
  PanelLeftClose, PanelLeftOpen, Receipt, ShoppingBasket, Sprout, UserRound, Users, X,
} from "lucide-react";
import { Brand } from "@/components/site/brand";
import { dashboard, type Role } from "@/lib/auth/routes";
import { cn } from "@/lib/utils";

const roles = { user: "Buyer", operator: "Operator", admin: "Admin" };
type Account = { name: string; image?: string | null; role: Role; isVerified?: boolean | null };
type Item = { label: string; icon: typeof House; href?: string; reason?: string };

function menu(account: Account): Item[] {
  const root = dashboard(account.role);
  const tools: Record<Role, Item[]> = {
    user: [
      { label: "My Orders", icon: ShoppingBasket, href: root + "/orders" },
      { label: "Payment History", icon: CreditCard, href: root + "/payments" },
    ],
    operator: [
      { label: "Add a Batch", icon: CirclePlus, href: account.isVerified ? root + "/add-batch" : undefined, reason: "Locked" },
      { label: "My Batches", icon: Layers, href: root + "/my-batches" },
    ],
    admin: [
      { label: "Manage Crops", icon: Sprout, href: root + "/crops" },
      { label: "Manage Users", icon: Users, href: root + "/users" },
      { label: "All Batches", icon: Layers, href: root + "/batches" },
      { label: "Transactions", icon: Receipt, href: root + "/transactions" },
    ],
  };
  return [
    { label: "Overview", icon: LayoutDashboard, href: root },
    ...tools[account.role],
    { label: "Profile", icon: UserRound, href: "/dashboard/profile" },
  ];
}

type ShellProps = { account: Account; children: ReactNode; logout: () => void };

export function DashboardShell({ account, children, logout }: ShellProps) {
  const path = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const [compact, setCompact] = useState(false);
  const [failed, setFailed] = useState<string>();
  const role = roles[account.role];
  const close = () => drawer.current?.close();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  useEffect(() => { close(); }, [path]);

  function sidebar(small: boolean, mobile = false) {
    const row = cn("flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium",
      small && "justify-center px-0");
    return (
      <div className="flex h-full flex-col overflow-y-auto bg-card p-4">
        <div className="flex min-h-12 items-center justify-between px-1">
          <Brand className={small ? "[&_span]:hidden" : ""} />
          {mobile && <button aria-label="Close dashboard menu" className="size-11 rounded-lg p-2 hover:bg-muted" onClick={close}><X /></button>}
        </div>
        <nav aria-label={role + " dashboard"} className="mt-8 grid gap-1">
          {!small && <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{role} dashboard</p>}
          {menu(account).map(({ label, icon: Icon, href, reason }) => {
            const active = path === href || (href !== dashboard(account.role) && !!href && path.startsWith(href + "/"));
            const content = <><Icon size={20} aria-hidden /><span className={small ? "sr-only" : ""}>{label}</span></>;
            return href ? (
              <Link key={label} href={href} title={small ? label : undefined} onClick={close}
                aria-current={active ? "page" : undefined}
                className={cn(row, active ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}>
                {content}
              </Link>
            ) : (
              <span key={label} aria-disabled="true" role="link" title={label + " · " + (reason ?? "Soon")}
                className={cn(row, "text-muted-foreground")}>
                {content}
                <span className={small ? "sr-only" : "ml-auto rounded-full bg-muted px-2 py-1 text-xs"}>{reason ?? "Soon"}</span>
              </span>
            );
          })}
        </nav>
        <div className="mt-auto pt-8">
          <button title="Sign out" className={cn(row, "text-destructive hover:bg-red-50")}
            onClick={() => { close(); logout(); }}>
            <LogOut size={20} aria-hidden /><span className={small ? "sr-only" : ""}>Sign out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh">
      <aside id="sidebar" className={cn("sticky top-0 hidden h-dvh shrink-0 border-r lg:block", compact ? "w-20" : "w-64")}>
        {sidebar(compact)}
      </aside>
      <dialog ref={drawer} id="dashboard-menu" aria-label="Dashboard navigation"
        onClick={event => { if (event.target === event.currentTarget) close(); }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[90vw] backdrop:bg-black/45">
        {sidebar(false, true)}
      </dialog>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-18 items-center gap-2 border-b bg-card px-3 sm:gap-4 sm:px-7">
          <button aria-haspopup="dialog" aria-controls="dashboard-menu" aria-label="Open dashboard menu"
            className="rounded-xl p-3 hover:bg-muted lg:hidden" onClick={() => drawer.current?.showModal()}><Menu size={20} /></button>
          <button aria-controls="sidebar" aria-expanded={!compact} aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-xl p-3 hover:bg-muted lg:block" onClick={() => setCompact(!compact)}>
            {compact ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
          <Link href="/" className="flex min-h-11 min-w-11 items-center justify-center gap-2 p-2 text-sm font-semibold text-primary hover:underline">
            <House size={18} aria-hidden /><span className="max-sm:sr-only">Home</span>
          </Link>
          <div className="ml-auto"><ThemeSlider /></div>
          <Link href="/dashboard/profile" className="flex min-w-0 items-center gap-3 rounded-xl p-1 hover:bg-muted">
            <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-bold text-primary">
              {account.image && failed !== account.image ?
                // eslint-disable-next-line @next/next/no-img-element -- Uploaded photos and OAuth avatars use different hosts.
                <img src={account.image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" onError={() => setFailed(account.image ?? undefined)} />
                : account.name.trim().slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 text-sm max-[420px]:sr-only"><strong className="block truncate">{account.name}</strong>
              <span className="text-xs text-muted-foreground">{role}</span>
            </span>
          </Link>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
