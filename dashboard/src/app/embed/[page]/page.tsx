import { notFound } from "next/navigation";
import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { BarChartCard, ScatterCard } from "@/components/Charts";
import { GapTable } from "@/components/InteractiveTables";
import { DataBanner } from "@/components/DataBanner";

export const dynamic = "force-dynamic";

const PAGES = ["overview", "needs", "displacement", "presence", "gaps", "pipeline", "command"] as const;
type EmbedPage = (typeof PAGES)[number];

export default async function EmbedPage({
  params,
  searchParams,
}: {
  params: { page: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  if (!(PAGES as readonly string[]).includes(params.page)) notFound();
  const page = params.page as EmbedPage;
  const filters = parseFilters(searchParams);
  const { data, live, error } = await load(filters.period);
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-base font-bold">N-HIP — {page}</div>
          <div className="text-xs text-muted-foreground">Nigeria Humanitarian Intelligence Platform • embed view</div>
        </div>
        <a href={`/${page === "overview" ? "" : page}`} target="_blank" rel="noreferrer" className="text-xs text-primary underline">
          Open full dashboard
        </a>
      </div>
      <DataBanner live={live} error={error} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="People in need" value={fmt(data.pinTotal)} sub={filters.period} definition="PIN, intersectoral total, category total." />
        <KpiCard label={`Displaced — Round ${data.idpLatest.round}`} value={fmt(data.idpLatest.total)} sub={data.idpLatest.date} definition="Latest IOM DTM round." />
        <KpiCard label="Gap LGAs" value={String(data.gapLgas.length)} sub={`${fmt(data.gapAffected)} affected`} definition="PIN 50,000+ and fewer than 10 partners." />
        <KpiCard label="Active partners" value={fmt(data.partners)} sub={`${data.presenceLgas} LGAs`} definition="Distinct organisations in operational presence." />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="People in need by state">
          <BarChartCard data={data.pinByState.map((s) => ({ name: s.state, pin: s.pin }))} xKey="name" yKey="pin" name="People in need" />
        </ChartCard>
        {page === "gaps" ? (
          <ChartCard title="Gap quadrant — PIN vs partners">
            <ScatterCard data={data.gapLgas.map((g) => ({ x: g.orgs, y: g.pin, name: `${g.name} (${g.state})` }))} />
          </ChartCard>
        ) : (
          <ChartCard title="IDPs by reporting round">
            <BarChartCard data={data.idpByRound.map((r) => ({ name: `R${r.round}`, total: r.total }))} xKey="name" yKey="total" name="IDPs" />
          </ChartCard>
        )}
      </div>
      {page === "gaps" && (
        <div className="mt-4">
          <GapTable rows={data.gapLgas} />
        </div>
      )}
    </div>
  );
}
