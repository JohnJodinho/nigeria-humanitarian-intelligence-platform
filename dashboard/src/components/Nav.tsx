"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Command,
  Home,
  Map,
  Moon,
  Search,
  Sun,
  Users,
  HeartPulse,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const NAV = [
  { href: "/", label: "Overview", icon: Home, page: "overview" },
  { href: "/needs", label: "Needs & Vulnerability", icon: BarChart3, page: "needs" },
  { href: "/displacement", label: "Displacement & IDPs", icon: Users, page: "displacement" },
  { href: "/presence", label: "3W Presence", icon: Map, page: "presence" },
  { href: "/gaps", label: "Gap Analysis", icon: HeartPulse, page: "gaps" },
  { href: "/pipeline", label: "Pipeline Health", icon: Activity, page: "pipeline" },
  { href: "/command", label: "Command Center", icon: LayoutDashboard, page: "command" },
];

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
        localStorage.setItem("nhip-theme", next ? "dark" : "light");
      }}
      className="rounded-lg border p-2 hover:bg-muted"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r bg-card p-4 lg:flex">
      <Link href="/" className="mb-6">
        <div className="text-lg font-bold">N-HIP</div>
        <div className="text-xs text-muted-foreground">Nigeria Humanitarian Intelligence Platform</div>
      </Link>
      <nav className="space-y-1">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted",
              pathname === item.href && "bg-muted font-semibold"
            )}
          >
            <item.icon className="h-4 w-4" /> {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto rounded-lg bg-muted p-3 text-xs text-muted-foreground">
        Data: UN OCHA HDX HAPI v2, via Supabase. Public humanitarian statistics; no personal data.
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex min-h-[56px] justify-around border-t bg-card pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden">
      {NAV.slice(0, 5).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-label={item.label}
          className={cn("flex min-h-[48px] min-w-[52px] flex-col items-center justify-center gap-0.5 px-2 py-1 text-[10px]", pathname === item.href ? "font-semibold text-primary" : "text-muted-foreground")}
        >
          <item.icon className="h-5 w-5" /> {item.label.split(" ")[0]}
        </Link>
      ))}
    </nav>
  );
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const results = NAV.filter((n) => n.label.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-muted-foreground hover:bg-muted">
        <Search className="h-4 w-4" /> Search <kbd className="rounded border px-1 text-xs">Ctrl K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
          <div className="mt-20 w-full max-w-lg rounded-xl border bg-card p-3 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 border-b pb-2">
              <Command className="h-4 w-4 text-muted-foreground" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Go to a page, e.g. gaps…" className="w-full bg-transparent text-sm outline-none" />
            </div>
            <div className="mt-2 space-y-1">
              {results.map((r) => (
                <Link key={r.href} href={r.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
                  {r.label}
                </Link>
              ))}
              {results.length === 0 && <p className="px-3 py-2 text-sm text-muted-foreground">No page matches.</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
