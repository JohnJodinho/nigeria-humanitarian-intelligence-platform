import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { PageHeader } from "@/components/PageHeader";
import { FilterBar } from "@/components/FilterBar";
import { DataBanner } from "@/components/DataBanner";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { BarChartCard, DonutCard } from "@/components/Charts";
import { DataTable } from "@/components/DataTable";
import { MapCard } from "@/components/MapLazy";
import { presencePoints } from "@/lib/mapPoints";

export const dynamic = "force-dynamic";

export default async function PresencePage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const filters = parseFilters(searchParams);
  const { data, live, error } = await load(filters.period);
  const sectors = filters.sector ? data.presenceBySector.filter((s) => s.sector === filters.sector) : data.presenceBySector;
  const rows = (filters.q ? data.orgsPerLga.filter((r) => r.name.toLowerCase().includes(filters.q.toLowerCase())) : data.orgsPerLga)
    .sort((a, b) => b.orgs - a.orgs)
    .slice(0, 100);
  const mapRows = data.orgsPerLga.filter(
    (r) =>
      (!filters.state || r.state === filters.state) &&
      (!filters.q || r.name.toLowerCase().includes(filters.q.toLowerCase()))
  );
  return (
    <div className="space-y-4">
      <PageHeader title="3W Operational Presence & Response Matrix" description="Who does What Where: organisations, sectors and LGAs covered. Search an LGA to see its partner count." />
      <FilterBar filters={filters} />
      <DataBanner live={live} error={error} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active partners" value={fmt(data.partners)} sub={`${data.presenceLgas} LGAs`} definition="Distinct organisations in operational presence, Jul 2025–Jun 2026." />
        <KpiCard label="LGAs covered" value={fmt(data.presenceLgas)} sub="of 65 needs LGAs" definition="LGAs with at least one operating partner. 4 needs LGAs have no presence at all." />
        <KpiCard label="Sectors present" value="9" sub="NUT to SHL" definition="Sectors with at least one presence row in the period." />
        <KpiCard label="Presence rows" value={fmt(2108)} sub="fact_operational_presence" definition="Rows in the presence fact table. The README baseline was 985 rows — the table has grown since." />
      </div>
      <MapCard
        title="Partners per LGA — map"
        definition="Each bubble is an LGA, sized by the number of operating partners. Tap a bubble for the partner count and people in need."
        page="presence"
        points={presencePoints(mapRows)}
        legend={[{ color: "#059669", label: "Partners present (bubble size = partner count)" }]}
        note="Bubbles sit on LGA centre points from dim_admin2. No LGA boundaries are shown — the database holds centre points only."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="LGAs covered by sector" definition="Hover for the exact LGA count per sector.">
          <BarChartCard data={sectors.map((s) => ({ name: s.sector, lgas: s.lgas }))} xKey="name" yKey="lgas" name="LGAs covered" />
        </ChartCard>
        <ChartCard title="Coverage share by sector" definition="Share of the 61 covered LGAs per sector.">
          <DonutCard data={sectors.map((s) => ({ name: s.sector, value: s.lgas }))} nameKey="name" valueKey="value" />
        </ChartCard>
      </div>
      <DataTable
        title="Partners per LGA"
        filename="nhip-partners-per-lga.csv"
        rows={rows}
        columns={[
          { key: "name", label: "LGA" },
          { key: "state", label: "State" },
          { key: "orgs", label: "Partners", format: "number" },
          { key: "pin", label: "People in need", format: "number" },
        ]}
      />
    </div>
  );
}
