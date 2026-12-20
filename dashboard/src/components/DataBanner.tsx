import { AlertTriangle, Database } from "lucide-react";
import { SNAPSHOT_LABEL } from "@/lib/snapshot";

export function DataBanner({ live, error }: { live: boolean; error?: string }) {
  if (live) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
        <Database className="h-4 w-4" />
        <span>
          Live data from the Supabase REST API, cached for 1 hour. Last ETL run: 19 Dec 2026, 07:35–07:39 UTC.
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        {SNAPSHOT_LABEL} — live data is unavailable
        {error === "missing-key"
          ? " because the anon key is not set in Vercel yet (NEXT_PUBLIC_SUPABASE_ANON_KEY)."
          : error === "schema-not-exposed"
            ? " because schema `core` is not yet exposed in Supabase API settings."
            : ". "}
        Figures below are the verified snapshot, not live data. Set the key and expose `core` to go live.
      </span>
    </div>
  );
}
