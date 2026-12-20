import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { PageHeader } from "@/components/PageHeader";
import { FilterBar } from "@/components/FilterBar";
import { DataBanner } from "@/components/DataBanner";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { BarChartCard, LineChartCard } from "@/components/Charts";
import { IDP_DISTINCT_LGAS } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function DisplacementPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const filters = parseFilters(searchParams);
  const { data, live, error } = await load(filters.period);
  const rounds = filters.round ? data.idpByRound.filter((r) => String(r.round) === filters.round) : data.idpByRound;
  return (
    <div className="space-y-4">
      <PageHeader title="Displacement Tracking & IDP Dynamics" description="IOM DTM survey rounds, geographic concentration and top IDP-burden LGAs. Filter by reporting round." />
      <FilterBar filters={filters} showRound />
      <DataBanner live={live} error={error} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label={`IDPs — Round ${data.idpLatest.round}`} value={fmt(data.idpLatest.total)} sub={`${data.idpLatest.lgas} LGAs • ${data.idpLatest.date}`} definition="Latest IOM DTM round, Lake Chad Basin Crisis operation. One round only — summing rounds double-counts the same people." />
        <KpiCard label="Round 51 (31 Oct 2025)" value={fmt(2333190)} sub="For comparison" definition="Previous round total, same operation. Round 52 rose by 35,541." />
        <KpiCard label="Distinct LGAs surveyed" value={fmt(IDP_DISTINCT_LGAS)} sub="All rounds" definition="336 distinct LGAs appear in fact_idps across all rounds and operations. The card figure of 331 surveyed LGAs is the older README snapshot." />
        <KpiCard label="IDP rows loaded" value={fmt(12415)} sub="fact_idps" definition="Rows in the IDP fact table. The headline is always one round, never the sum of all rows." />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="IDPs by reporting round" definition="Hover a point for the round total. The latest round is the current figure.">
          <LineChartCard data={rounds.map((r) => ({ name: `Round ${r.round}`, total: r.total }))} xKey="name" yKey="total" name="IDPs" />
        </ChartCard>
        <ChartCard title="IDPs by round (bars)" definition="Same data as bars, for easier round-to-round comparison.">
          <BarChartCard data={rounds.map((r) => ({ name: `R${r.round}`, total: r.total }))} xKey="name" yKey="total" name="IDPs" />
        </ChartCard>
      </div>
    </div>
  );
}
