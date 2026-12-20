"use client";
import { useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  sub,
  definition,
  trend,
}: {
  label: string;
  value: string;
  sub: string;
  definition: string;
  trend?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div
      className="relative rounded-xl border bg-card p-4 shadow-sm"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <span>{label}</span>
        <button
          type="button"
          aria-label={`About ${label}`}
          onClick={() => setShow((s) => !s)}
          className="rounded-full p-0.5 hover:bg-muted"
        >
          <Info className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-1 text-2xl font-bold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
      {trend && <div className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">{trend}</div>}
      {show && (
        <div className="absolute left-0 top-full z-30 mt-2 w-64 rounded-lg border bg-popover bg-card p-3 text-xs leading-relaxed shadow-lg">
          {definition}
        </div>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return <div className={cn("h-28 animate-pulse rounded-xl border bg-muted/50")} />;
}
