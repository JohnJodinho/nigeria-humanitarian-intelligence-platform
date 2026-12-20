import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { PageHeader } from "@/components/PageHeader";
import { FilterBar } from "@/components/FilterBar";
import { DataBanner } from "@/components/DataBanner";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { BarChartCard, DonutCard } from "@/components/Charts";
import { MapCard } from "@/components/MapLazy";
import { pinPoints } from "@/lib/mapPoints";
import { POPULATION_2022 } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function NeedsPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const filters = parseFilters(searchParams);
  const { data, live, error } = await load(filters.period);
  const sectors = filters.sector ? data.pinBySector.filter((s) => s.sector === filters.sector) : data.pinBySector;
  const mapRows = data.pinByLga.filter(
    (r) =>
      (!filters.state || r.state === filters.state) &&
      (!filters.q || r.name.toLowerCase().includes(filters.q.toLowerCase()))
  );
  return (
    <div className="space-y-4">
      <PageHeader title="Humanitarian Needs & Sector Vulnerability" description="Demographic disaggregation and sector severity. Use the sector, category, group, gender and age filters — they sync to the URL." />
      <FilterBar filters={filters} />
      <DataBanner live={live} error={error} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="People in need" value={fmt(data.pinTotal)} sub={`${filters.period} • intersectoral total`} definition="PIN, category total, sector INTERSECTORAL, population_status INN. The headline slice used across this dashboard." />
        <KpiCard label="Population (2022)" value={fmt(POPULATION_2022)} sub="37 states • gender all, age all" definition="Total population, 2022, gender all and age range all. Do not sum across gender or age ranges — those rows overlap." />
        <KpiCard label="LGAs with needs" value="65" sub="Borno 27 • Adamawa 21 • Yobe 17" definition="Crisis-affected LGAs with intersectoral needs in the selected period." />
        <KpiCard label="Needs rows loaded" value={fmt(data.needsRows)} sub="fact_humanitarian_needs" definition="Rows in the needs fact table as loaded (all categories and sectors, before the headline slice is applied)." />
      </div>
      <MapCard
        title="People in need by LGA — map"
        definition="Each bubble is an LGA, sized by people in need and coloured by state. Tap a bubble for the exact figure."
        page="needs"
        points={pinPoints(mapRows)}
        legend={[
          { color: "#2563eb", label: "Borno" },
          { color: "#059669", label: "Adamawa" },
          { color: "#d97706", label: "Yobe" },
        ]}
        note="Bubbles sit on LGA centre points from dim_admin2. No LGA boundaries are shown — the database holds centre points only."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="People in need by sector" definition="Hover for the exact figure per sector. The intersectoral total is the headline; sector rows overlap and must not be summed.">
          <BarChartCard data={sectors.map((s) => ({ name: s.sector, pin: s.pin }))} xKey="name" yKey="pin" name="People in need" />
        </ChartCard>
        <ChartCard title="Needs share by sector" definition="Share of the total-slice PIN across sectors.">
          <DonutCard data={sectors.map((s) => ({ name: s.sector, value: s.pin }))} nameKey="name" valueKey="value" />
        </ChartCard>
      </div>
    </div>
  );
}
