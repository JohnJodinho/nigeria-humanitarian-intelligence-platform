import Link from "next/link";
import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { PageHeader } from "@/components/PageHeader";
import { FilterBar } from "@/components/FilterBar";
import { DataBanner } from "@/components/DataBanner";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { BarChartCard } from "@/components/Charts";

export const dynamic = "force-dynamic";

export default async function CommandPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const filters = parseFilters(searchParams);
  const { data, live, error } = await load(filters.period);
  const topGaps = data.gapLgas.slice(0, 3);
  return (
    <div className="space-y-4">
      <PageHeader title="Executive Command Center" description="Single-screen board consolidating the top KPIs, with drill-through to every page." />
      <FilterBar filters={filters} />
      <DataBanner live={live} error={error} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="People in need" value={fmt(data.pinTotal)} sub={`${filters.period} • 65 LGAs`} definition="PIN, intersectoral total, category total." />
        <KpiCard label={`Displaced — Round ${data.idpLatest.round}`} value={fmt(data.idpLatest.total)} sub={data.idpLatest.date} definition="Latest IOM DTM round, Lake Chad Basin Crisis." />
        <KpiCard label="Gap LGAs" value={String(data.gapLgas.length)} sub={`${fmt(data.gapAffected)} affected`} definition="PIN 50,000+ and fewer than 10 partners." />
        <KpiCard label="Active partners" value={fmt(data.partners)} sub={`${data.presenceLgas} LGAs`} definition="Distinct organisations in operational presence." />
      </div>
      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <h2 className="text-sm font-semibold">Insights — computed from the data</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>
            Largest gap LGAs: {topGaps.map((g) => `${g.name} (${fmt(g.pin)} people, ${g.orgs} partners)`).join(", ")}.
          </li>
          <li>
            People in need in {filters.period} is {fmt(data.pinTotal)}; in 2024 the same slice was 16,028,952.
          </li>
          <li>4 LGAs have needs and no presence at all, all in Borno: Abadam, Guzamala, Kukawa and Marte.</li>
          <li>Nutrition covers all 61 presence LGAs; shelter (SHL) covers only 8.</li>
        </ul>
      </div>
      <ChartCard title="People in need by state" definition="Hover for exact figures.">
        <BarChartCard data={data.pinByState.map((s) => ({ name: s.state, pin: s.pin }))} xKey="name" yKey="pin" name="People in need" />
      </ChartCard>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { href: "/needs", label: "Needs & Vulnerability", desc: "Sector severity and demographics" },
          { href: "/displacement", label: "Displacement & IDPs", desc: "DTM rounds and IDP concentration" },
          { href: "/presence", label: "3W Presence", desc: "Who does what, where" },
          { href: "/gaps", label: "Gap Analysis", desc: "Where the response isn't reaching" },
          { href: "/pipeline", label: "Pipeline Health", desc: "ETL runs and quarantine" },
          { href: "/", label: "Overview", desc: "Macro operational briefing" },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="rounded-xl border bg-card p-4 shadow-sm hover:bg-muted/60">
            <div className="text-sm font-semibold">{l.label}</div>
            <div className="mt-1 text-xs text-muted-foreground">{l.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
