"use client";

import { ThemeSlider } from "@/components/ui/theme-slider";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { dashboard } from "@/lib/auth/routes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brand } from "./brand";
import { activeRoute, navigation } from "./navigation";

function NavLinks({ path, close }: { path: string; close: () => void }) {
  return navigation.map(({ href, label }) => (
    <Link key={href} href={href} onClick={close}
      aria-current={activeRoute(path, href) ? "page" : undefined}
      className="rounded-lg px-4 py-3 text-sm font-semibold text-muted-foreground hover:text-primary aria-[current=page]:bg-secondary aria-[current=page]:text-primary lg:py-2">
      {label}
    </Link>
  ));
}

function AccountLinks({ close }: { close: () => void }) {
  return (
    <>
      <Button asChild variant="outline" className="border-transparent bg-transparent px-4 text-primary">
        <Link href="/login" onClick={close}>Login</Link>
      </Button>
      <Button asChild><Link href="/register" onClick={close}>Register</Link></Button>
    </>
  );
}

export function Navbar() {
  const { user, pending, logout } = useAuth();
  const path = usePathname();
  const [panel, setPanel] = useState<"account" | "links" | null>(null);
  const [failedImage, setFailedImage] = useState<string>();
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const close = () => setPanel(null);
  const role = user?.role ?? "user";

  useEffect(() => {
    if (!panel) return;
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("popstate", close);
    };
  }, [panel]);

  return (
    <header ref={header} className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-18 max-w-7xl items-center justify-between gap-2 px-4 max-[360px]:gap-1 max-[360px]:px-2 sm:px-8">
        <div onClick={close}><Brand className="max-[420px]:text-base max-[420px]:gap-1 max-[420px]:[&_svg]:size-7 max-[360px]:text-sm" /></div>
        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          <NavLinks path={path} close={close} />
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeSlider />
          {pending ? <div role="status" aria-label="Loading account" className="size-10 animate-pulse rounded-full bg-secondary" /> :
            user ? (
              <div className="relative">
                <button aria-label="Account options" aria-expanded={panel === "account"}
                  aria-controls="account-links" className="flex items-center gap-1 rounded-full p-1 hover:bg-secondary"
                  onClick={event => {
                    trigger.current = event.currentTarget;
                    setPanel(panel === "account" ? null : "account");
                  }}>
                  <span className="grid size-10 place-items-center overflow-hidden rounded-full bg-primary font-bold text-primary-foreground">
                    {user.image && user.image !== failedImage ?
                      // eslint-disable-next-line @next/next/no-img-element -- OAuth and uploaded avatars can use different hosts.
                      <img src={user.image} alt="" referrerPolicy="no-referrer" className="size-10 object-cover" onError={() => setFailedImage(user.image ?? undefined)} />
                      : user.name.trim().slice(0, 1).toUpperCase()}
                  </span>
                  <ChevronDown className="hidden sm:block" size={16} aria-hidden />
                </button>
                <div id="account-links" hidden={panel !== "account"}
                  className="absolute top-full right-0 mt-2 w-56 rounded-2xl border bg-card p-2 text-sm shadow-lg">
                  <div className="mb-1 border-b px-3 py-3">
                    <p className="mb-2 truncate font-semibold">{user.name}</p>
                    <Badge>{{ user: "User", operator: "Operator", admin: "Admin" }[role]}</Badge>
                  </div>
                  <Link href={dashboard(role)} onClick={close} className="flex items-center gap-3 rounded-lg p-3 hover:bg-muted">
                    <LayoutDashboard size={17} /> Dashboard
                  </Link>
                  <button onClick={() => { close(); void logout(); }}
                    className="flex w-full items-center gap-3 rounded-lg p-3 text-destructive hover:bg-muted">
                    <LogOut size={17} /> Logout
                  </button>
                </div>
              </div>
            ) : <div className="flex items-center gap-1 max-lg:[&>a:last-child]:hidden max-lg:[&>a]:px-2"><AccountLinks close={close} /></div>}
          <Button size="icon" variant="outline" className="border-0 bg-transparent lg:hidden"
            aria-label={panel === "links" ? "Close navigation" : "Open navigation"}
            aria-controls="mobile-links" aria-expanded={panel === "links"}
            onClick={event => {
              trigger.current = event.currentTarget;
              setPanel(panel === "links" ? null : "links");
            }}>
            {panel === "links" ? <X /> : <Menu />}
          </Button>
        </div>
        <nav id="mobile-links" aria-label="Mobile" className={cn(
          "absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-auto border-y bg-background p-4 shadow-lg lg:hidden",
          panel === "links" ? "grid gap-1" : "hidden",
        )}>
          <NavLinks path={path} close={close} />
          {!pending && !user && <div className="mt-3 grid grid-cols-2 border-t pt-4"><AccountLinks close={close} /></div>}
        </nav>
      </div>
    </header>
  );
}
