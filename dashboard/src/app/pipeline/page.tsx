import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { PageHeader } from "@/components/PageHeader";
import { FilterBar } from "@/components/FilterBar";
import { DataBanner } from "@/components/DataBanner";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { BarChartCard } from "@/components/Charts";
import { DataTable } from "@/components/DataTable";
import { PIPELINE_SNAPSHOT } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function PipelinePage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const filters = parseFilters(searchParams);
  const { live, error } = await load(filters.period);
  const p = PIPELINE_SNAPSHOT;
  return (
    <div className="space-y-4">
      <PageHeader title="Data Pipeline Observability & Telemetry" description="Daily ETL runs, endpoints and quarantine. Audit tables are not exposed through the public REST API, so this page shows the verified snapshot and is labelled as such." />
      <FilterBar filters={filters} />
      <DataBanner live={live} error={error} />
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
        Pipeline figures below are the verified snapshot from {p.lastRun} (audit.pipeline_runs / audit.pipeline_quarantine_log). They are not live REST data, because the audit schema is deliberately not exposed to the anon key.
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Last run" value="19 Dec 2026" sub="07:35–07:39 UTC" definition="Most recent daily ETL run recorded in audit.pipeline_runs." />
        <KpiCard label="Endpoints" value={String(p.endpoints)} sub={`${p.success} success, ${p.warning} warning`} definition="9 endpoints in the last run: 6 SUCCESS, 3 WARNING." />
        <KpiCard label="Overall runs" value={fmt(p.overall.success + p.overall.warning + p.overall.failure)} sub={`${p.overall.success} success • ${p.overall.warning} warning • ${p.overall.failure} failure`} definition="All pipeline runs on record. Latest failure: 8 Dec 2026, 12:56 UTC." />
        <KpiCard label="Quarantined (last run)" value={fmt(1015 + 863 + 54)} sub="Across 3 warning endpoints" definition="Records quarantined in the last run. Main reason: missing admin2_code (null)." />
      </div>
      <ChartCard title="Last run: extracted vs inserted vs quarantined" definition="Hover for exact counts per endpoint.">
        <BarChartCard
          data={p.warnings.map((w) => ({ name: w.endpoint.replace("fact_", ""), extracted: w.extracted, inserted: w.inserted }))}
          xKey="name"
          yKey="extracted"
          name="Extracted"
        />
      </ChartCard>
      <DataTable
        title="Warning endpoints — last run"
        filename="nhip-pipeline-warnings.csv"
        rows={p.warnings}
        columns={[
          { key: "endpoint", label: "Endpoint", render: (r) => r.endpoint, value: (r) => r.endpoint },
          { key: "extracted", label: "Extracted", render: (r) => fmt(r.extracted), value: (r) => r.extracted },
          { key: "inserted", label: "Inserted", render: (r) => fmt(r.inserted), value: (r) => r.inserted },
          { key: "quarantined", label: "Quarantined", render: (r) => fmt(r.quarantined), value: (r) => r.quarantined },
        ]}
      />
      <p className="text-xs text-muted-foreground">{p.quarantineNote}</p>
    </div>
  );
}
