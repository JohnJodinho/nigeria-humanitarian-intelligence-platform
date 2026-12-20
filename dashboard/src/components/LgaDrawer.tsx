"use client";
import { X } from "lucide-react";
import { fmt } from "@/lib/filters";

export type LgaDetail = { code: string; name: string; state: string; pin: number; orgs: number };

export function LgaDrawer({ lga, onClose }: { lga: LgaDetail | null; onClose: () => void }) {
  if (!lga) return null;
  const isGap = lga.pin >= 50000 && lga.orgs < 10;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div className="w-full max-w-sm overflow-y-auto bg-card p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold">{lga.name}</h2>
            <p className="text-sm text-muted-foreground">
              {lga.state} • {lga.code}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg border p-1.5 hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between border-b pb-2">
            <dt className="text-muted-foreground">People in need</dt>
            <dd className="font-semibold">{fmt(lga.pin)}</dd>
          </div>
          <div className="flex justify-between border-b pb-2">
            <dt className="text-muted-foreground">Operating partners</dt>
            <dd className="font-semibold">{lga.orgs}</dd>
          </div>
          <div className="flex justify-between border-b pb-2">
            <dt className="text-muted-foreground">Gap LGA?</dt>
            <dd className="font-semibold">{isGap ? "Yes — PIN 50k+ and under 10 partners" : "No"}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Gap definition: PIN of at least 50,000 and fewer than 10 operating partners. People in need is the
          intersectoral total for the selected period. Partner counts come from operational presence.
        </p>
      </div>
    </div>
  );
}
