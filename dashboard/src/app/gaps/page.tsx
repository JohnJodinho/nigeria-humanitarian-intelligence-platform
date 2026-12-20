import { parseFilters, fmt } from "@/lib/filters";
import { load } from "@/lib/load";
import { PageHeader } from "@/components/PageHeader";
import { FilterBar } from "@/components/FilterBar";
import { DataBanner } from "@/components/DataBanner";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { ScatterCard } from "@/components/Charts";
import { GapTable } from "@/components/InteractiveTables";
import { MapCard } from "@/components/MapLazy";
import { gapPoints, pinPoints } from "@/lib/mapPoints";
import { NO_PRESENCE_LGAS } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function GapsPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const filters = parseFilters(searchParams);
  const { data, live, error } = await load(filters.period);
  const rows = (filters.state ? data.gapLgas.filter((g) => g.state === filters.state) : data.gapLgas).filter((g) =>
    filters.q ? g.name.toLowerCase().includes(filters.q.toLowerCase()) : true
  );
  const gapCodes = new Set(rows.map((g) => g.code));
  const contextRows = data.pinByLga
    .filter((r) => !gapCodes.has(r.code))
    .filter((r) => (!filters.state || r.state === filters.state) && (!filters.q || r.name.toLowerCase().includes(filters.q.toLowerCase())));
  return (
    <div className="space-y-4">
      <PageHeader
        title="Partner Presence Density & Needs Gap Analysis"
        description="Decision-support scatter: LGAs where need is acute but presence is sparse. Click a row to open the LGA detail drawer."
      />
      <FilterBar filters={filters} />
      <DataBanner live={live} error={error} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Gap LGAs" value={String(data.gapLgas.length)} sub={`${filters.period} • PIN 50k+, under 10 partners`} definition="Gap LGA: PIN of at least 50,000 and fewer than 10 operating partners. 2025: 21 LGAs. 2024: 24 LGAs. The stale card figure of 32 LGAs is not used." />
        <KpiCard label="People affected" value={fmt(data.gapAffected)} sub="Sum of PIN in gap LGAs" definition="Sum of people in need across the gap LGAs only. 2025: 1,861,589. 2024: 5,069,585." />
        <KpiCard label="No presence at all" value="4" sub="All in Borno" definition="LGAs with needs and zero operating partners: Abadam, Guzamala, Kukawa and Marte. A stricter count than the gap definition." />
        <KpiCard label="Under 10 partners" value="24" sub={`${fmt(1978592)} people`} definition="LGAs with fewer than 10 partners, without the PIN 50,000 filter. 24 LGAs in 2025." />
      </div>
      <MapCard
        title="Gap LGAs — map"
        definition="Red bubbles are the gap LGAs: PIN of at least 50,000 with fewer than 10 operating partners. Grey dots are the other needs LGAs, for context."
        page="gaps"
        points={gapPoints(rows)}
        contextPoints={pinPoints(contextRows).map((p) => ({ ...p, color: "#94a3b8" }))}
        legend={[
          { color: "#dc2626", label: "Gap LGA (PIN 50k+, under 10 partners)" },
          { color: "#94a3b8", label: "Other needs LGA" },
        ]}
        note="Bubbles sit on LGA centre points from dim_admin2. No LGA boundaries are shown — the database holds centre points only."
      />
      <ChartCard
        title="Gap quadrant — PIN vs operating partners"
        definition="Each dot is an LGA. The gap quadrant is high PIN (50,000+) with few partners (under 10). Hover a dot for the LGA, its PIN and its partner count."
      >
        <ScatterCard data={data.gapLgas.map((g) => ({ x: g.orgs, y: g.pin, name: `${g.name} (${g.state})` }))} />
      </ChartCard>
      <GapTable rows={rows} />
      <div className="rounded-xl border bg-card p-4 text-sm shadow-sm">
        <h2 className="text-sm font-semibold">No presence at all</h2>
        <p className="mt-1 text-muted-foreground">
          {NO_PRESENCE_LGAS.map((l) => `${l.name} (${fmt(l.pin)})`).join(", ")} — {fmt(213821)} people in need, zero partners.
        </p>
      </div>
    </div>
  );
}
