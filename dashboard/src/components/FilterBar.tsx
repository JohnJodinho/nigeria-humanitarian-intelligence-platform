"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Copy, RotateCcw, Search } from "lucide-react";
import { activeChips, type Filters } from "@/lib/filters";

function update(router: ReturnType<typeof useRouter>, pathname: string, sp: URLSearchParams, key: string, value: string) {
  if (value) sp.set(key, value);
  else sp.delete(key);
  router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
}

export function FilterBar({ filters, showRound = false }: { filters: Filters; showRound?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [q, setQ] = useState(filters.q);

  const set = useCallback(
    (key: string, value: string) => {
      const sp = new URLSearchParams(searchParams.toString());
      update(router, pathname, sp, key, value);
    },
    [router, pathname, searchParams]
  );

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const selectCls =
    "min-h-[44px] rounded-lg border bg-background px-2 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary";

  return (
    <div className="sticky top-0 z-20 -mx-4 border-b bg-background/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:bg-card">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Period" className={selectCls} value={filters.period} onChange={(e) => set("period", e.target.value)}>
          <option value="2025">Period: 2025</option>
          <option value="2024">Period: 2024</option>
        </select>
        <select aria-label="State" className={selectCls} value={filters.state} onChange={(e) => set("state", e.target.value)}>
          <option value="">All BAY states</option>
          <option>Borno</option>
          <option>Adamawa</option>
          <option>Yobe</option>
        </select>
        <select aria-label="Sector" className={selectCls} value={filters.sector} onChange={(e) => set("sector", e.target.value)}>
          <option value="">All sectors</option>
          <option>INTERSECTORAL</option>
          <option>HEA</option>
          <option>NUT</option>
          <option>WSH</option>
          <option>EDU</option>
          <option>FSC</option>
          <option>PRO</option>
          <option>CCM</option>
        </select>
        <select aria-label="Category" className={selectCls} value={filters.category} onChange={(e) => set("category", e.target.value)}>
          <option value="">All categories</option>
          <option value="total">Total</option>
          <option value="INN">In need (INN)</option>
          <option value="AFF">Affected (AFF)</option>
          <option value="TGT">Targeted (TGT)</option>
        </select>
        {showRound && (
          <select aria-label="IDP round" className={selectCls} value={filters.round} onChange={(e) => set("round", e.target.value)}>
            <option value="">All rounds</option>
            <option value="52">Round 52 (latest)</option>
            <option value="51">Round 51</option>
            <option value="19">Round 19</option>
          </select>
        )}
        <div className="relative min-w-[180px] basis-full sm:basis-auto sm:flex-1">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            aria-label="Search an LGA"
            className="min-h-[44px] w-full rounded-lg border bg-background py-2.5 pl-8 pr-2 text-sm"
            placeholder="Search an LGA, e.g. Kukawa…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") set("q", q);
            }}
            onBlur={() => set("q", q)}
          />
        </div>
        <button type="button" onClick={() => router.replace(pathname)} className="flex min-h-[44px] items-center gap-1 rounded-lg border px-3 py-2.5 text-sm hover:bg-muted">
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
        <button type="button" onClick={copyLink} className="flex min-h-[44px] items-center gap-1 rounded-lg bg-primary px-3 py-2.5 text-sm text-primary-foreground hover:opacity-90">
          <Copy className="h-4 w-4" /> {copied ? "Link copied" : "Copy share link"}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        {activeChips(filters).map((c) => (
          <span key={c} className="rounded-full bg-muted px-2 py-1 text-muted-foreground">
            {c}
          </span>
        ))}
        <span className="rounded-full bg-muted px-2 py-1 text-muted-foreground">Filters sync to the URL — a copied link reopens this exact view</span>
      </div>
    </div>
  );
}
