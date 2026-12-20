"use client";
import { ReactNode } from "react";
import { Download, Maximize2 } from "lucide-react";

export function ChartCard({
  title,
  subtitle,
  definition,
  children,
  onExport,
  onExpand,
}: {
  title: string;
  subtitle?: string;
  definition?: string;
  children: ReactNode;
  onExport?: () => void;
  onExpand?: () => void;
}) {
  return (
    <section className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          {definition && <p className="mt-1 text-xs text-muted-foreground">{definition}</p>}
        </div>
        <div className="flex gap-1">
          {onExport && (
            <button type="button" onClick={onExport} aria-label={`Export ${title}`} className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border p-2 hover:bg-muted">
              <Download className="h-4 w-4" />
            </button>
          )}
          {onExpand && (
            <button type="button" onClick={onExpand} aria-label={`Expand ${title}`} className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border p-2 hover:bg-muted">
              <Maximize2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}
