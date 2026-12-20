import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { PageHeader } from "@/components/PageHeader";
import { FilterBar } from "@/components/FilterBar";
import { DataBanner } from "@/components/DataBanner";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { BarChartCard, LineChartCard } from "@/components/Charts";
import { MapCard } from "@/components/MapLazy";
import { idpPoints } from "@/lib/mapPoints";
import { IDP_DISTINCT_LGAS } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function DisplacementPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const filters = parseFilters(searchParams);
  const { data, live, error } = await load(filters.period);
  const rounds = filters.round ? data.idpByRound.filter((r) => String(r.round) === filters.round) : data.idpByRound;
  // The per-LGA map is for the latest round only. If an older round is
  // selected, the map is hidden rather than showing the wrong round.
  const showMap = !filters.round || filters.round === String(data.idpLatest.round);
  const mapRows = data.idpByLga.filter(
    (r) =>
      (!filters.state || r.state === filters.state) &&
      (!filters.q || r.name.toLowerCase().includes(filters.q.toLowerCase()))
  );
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
      {showMap ? (
        <MapCard
          title={`Displaced people by LGA — Round ${data.idpLatest.round} map`}
          definition="Each bubble is an LGA, sized by displaced people in the latest round. Tap a bubble for the exact figure."
          points={idpPoints(mapRows)}
          legend={[{ color: "#7c3aed", label: `Displaced, Round ${data.idpLatest.round}` }]}
          note="Bubbles sit on LGA centre points from dim_admin2. No LGA boundaries are shown — the database holds centre points only. LGAs outside Borno, Adamawa and Yobe are included when the live data has their coordinates."
        />
      ) : (
        <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          The per-LGA map shows the latest round (Round {data.idpLatest.round}). Select that round, or clear the round filter, to see it.
        </div>
      )}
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
