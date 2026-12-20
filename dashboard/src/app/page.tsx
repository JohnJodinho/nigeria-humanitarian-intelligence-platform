import { Suspense } from "react";
import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { PageHeader } from "@/components/PageHeader";
import { FilterBar } from "@/components/FilterBar";
import { DataBanner } from "@/components/DataBanner";
import { KpiCard, SkeletonCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { BarChartCard, DonutCard, LineChartCard } from "@/components/Charts";
import { MapCard } from "@/components/MapLazy";
import { pinPoints } from "@/lib/mapPoints";
import { PIN_2024, PIN_2025 } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function OverviewPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const filters = parseFilters(searchParams);
  const { data, live, error } = await load(filters.period);
  const pinByState = filters.state
    ? data.pinByState.filter((s) => s.state === filters.state)
    : data.pinByState;
  const pinTotal = filters.state
    ? pinByState.reduce((s, x) => s + x.pin, 0)
    : data.pinTotal;

  const mapRows = data.pinByLga.filter(
    (r) =>
      (!filters.state || r.state === filters.state) &&
      (!filters.q || r.name.toLowerCase().includes(filters.q.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Executive Humanitarian Overview"
        description="Macro operational briefing for Borno, Adamawa and Yobe. People in need, displacement, partners and response gaps — live from Supabase, the same data the Power BI report used."
      />
      <FilterBar filters={filters} />
      <DataBanner live={live} error={error} />
      <Suspense fallback={<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}</div>}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="People in need"
            value={fmt(pinTotal)}
            sub={`${filters.period} • ${filters.state || "65 LGAs, Borno / Adamawa / Yobe"}`}
            trend={filters.period === "2025" ? "Down from 16,028,952 in 2024" : "2025 figure: 7,847,048"}
            definition="People in need (PIN), intersectoral total, category total. One unduplicated slice only — never summed across categories, sectors, gender or age, which would double-count."
          />
          <KpiCard
            label={`Displaced — Round ${data.idpLatest.round}`}
            value={fmt(data.idpLatest.total)}
            sub={`${data.idpLatest.lgas} LGAs • ${data.idpLatest.date}`}
            definition="Latest IOM DTM round, Lake Chad Basin Crisis. Round 52, 31 Mar 2026: 2,368,731 people across 107 LGAs. Summing across rounds would count the same people many times."
          />
          <KpiCard
            label="Active partners"
            value={fmt(data.partners)}
            sub={`${data.presenceLgas} LGAs • 9 sectors`}
            definition="Distinct organisations in operational presence, Jul 2025–Jun 2026. 214 organisations across 61 LGAs."
          />
          <KpiCard
            label="Gap LGAs"
            value={String(data.gapLgas.length)}
            sub={`${fmt(data.gapAffected)} people affected`}
            definition="Gap LGA: PIN of at least 50,000 and fewer than 10 operating partners. Current figure for 2025 is 21 LGAs affecting 1,861,589 people — not the stale card figure of 32 / 2.96M."
          />
        </div>
      </Suspense>
      <MapCard
        title="People in need by LGA — map"
        definition="Each bubble is an LGA, sized by people in need and coloured by state. Tap a bubble for the exact figure."
        page="overview"
        points={pinPoints(mapRows)}
        legend={[
          { color: "#2563eb", label: "Borno" },
          { color: "#059669", label: "Adamawa" },
          { color: "#d97706", label: "Yobe" },
        ]}
        note="Bubbles sit on LGA centre points from dim_admin2. No LGA boundaries are shown — the database holds centre points only."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="People in need by state" definition="Hover a bar for the exact figure. Click a state filter above to focus one state.">
          <BarChartCard data={pinByState.map((s) => ({ name: s.state, pin: s.pin }))} xKey="name" yKey="pin" name="People in need" />
        </ChartCard>
        <ChartCard title="People in need, 2024 vs 2025" definition="Compare mode: the same intersectoral total slice in both years.">
          <BarChartCard
            data={[
              { name: "2024", pin: PIN_2024 },
              { name: "2025", pin: PIN_2025 },
            ]}
            xKey="name"
            yKey="pin"
            name="People in need"
          />
        </ChartCard>
        <ChartCard title="IDPs by reporting round" definition="Hover a point for the round total and LGAs surveyed.">
          <LineChartCard data={data.idpByRound.map((r) => ({ name: `Round ${r.round}`, total: r.total }))} xKey="name" yKey="total" name="IDPs" />
        </ChartCard>
        <ChartCard title="Presence by sector" definition="LGAs covered per sector. Nutrition covers all 61 presence LGAs.">
          <DonutCard data={data.presenceBySector.map((s) => ({ name: s.sector, value: s.lgas }))} nameKey="name" valueKey="value" />
        </ChartCard>
      </div>
    </div>
  );
}
