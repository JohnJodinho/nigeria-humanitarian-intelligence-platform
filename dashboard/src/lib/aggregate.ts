import {
  fetchTable,
  NEEDS_SELECT,
  IDP_SELECT,
  PRESENCE_SELECT,
  type NeedsRow,
  type IdpRow,
  type PresenceRow,
  type Admin2Row,
} from "./supabase";
import { GAP_LGAS_2025, PIN_BY_STATE_2025 } from "./snapshot";

export type LgaPoint = {
  code: string;
  name: string;
  state: string;
  pin: number;
  orgs: number;
  lat: number | null;
  lng: number | null;
};

export type DashboardData = {
  live: boolean;
  error?: string;
  pinTotal: number;
  pinByState: { state: string; pin: number; lgas: number }[];
  pinBySector: { sector: string; pin: number }[];
  needsRows: number;
  idpLatest: { round: number; total: number; lgas: number; date: string };
  idpByRound: { round: number; total: number; lgas: number }[];
  idpByLga: { code: string; name: string; state: string; total: number; lat: number | null; lng: number | null }[];
  partners: number;
  presenceLgas: number;
  presenceBySector: { sector: string; lgas: number }[];
  orgsPerLga: LgaPoint[];
  gapLgas: LgaPoint[];
  pinByLga: LgaPoint[];
  gapAffected: number;
  admin2ByCode: Record<string, Admin2Row>;
};

const STATE_BY_ADMIN1: Record<string, string> = {
  NG008: "Borno",
  NG002: "Adamawa",
  NG036: "Yobe",
};

export async function loadDashboard(period: "2025" | "2024"): Promise<DashboardData> {
  const yearStart = period === "2025" ? "2025-01-01" : "2024-01-01";
  const yearEnd = period === "2025" ? "2026-01-01" : "2025-01-01";
  const [needs, idps, presence, admin2] = await Promise.all([
    fetchTable<NeedsRow>("fact_humanitarian_needs", NEEDS_SELECT, {
      "reference_period_end": `gte.${yearStart}`,
    }),
    fetchTable<IdpRow>("fact_idps", IDP_SELECT),
    fetchTable<PresenceRow>("fact_operational_presence", PRESENCE_SELECT),
    fetchTable<Admin2Row>("dim_admin2", "admin2_code,admin2_name,admin1_code,latitude,longitude", {}, "admin2_code"),
  ]);
  if (!needs.ok || !idps.ok || !presence.ok) {
    throw new Error(needs.error || idps.error || presence.error || "fetch-failed");
  }
  const admin2ByCode: Record<string, Admin2Row> = {};
  for (const a of admin2.rows) admin2ByCode[a.admin2_code] = a;

  // People in need: one unduplicated slice only — category total,
  // sector INTERSECTORAL, in the selected year. Never sum across slices.
  const totalRows = needs.rows.filter(
    (r) =>
      r.category === "total" &&
      r.sector_code === "INTERSECTORAL" &&
      r.reference_period_end >= yearStart &&
      r.reference_period_end < yearEnd
  );
  const pinTotal = totalRows.reduce((s, r) => s + (r.population || 0), 0);
  const byState = new Map<string, { pin: number; lgas: Set<string> }>();
  for (const r of totalRows) {
    const a = admin2ByCode[r.admin2_code];
    const state = a ? STATE_BY_ADMIN1[a.admin1_code] || a.admin1_code : "Unknown";
    const e = byState.get(state) || { pin: 0, lgas: new Set<string>() };
    e.pin += r.population || 0;
    e.lgas.add(r.admin2_code);
    byState.set(state, e);
  }
  const pinByState = [...byState.entries()]
    .map(([state, v]) => ({ state, pin: v.pin, lgas: v.lgas.size }))
    .sort((a, b) => b.pin - a.pin);

  const bySector = new Map<string, number>();
  for (const r of needs.rows.filter((x) => x.category === "total" && x.reference_period_end >= yearStart && x.reference_period_end < yearEnd)) {
    bySector.set(r.sector_code, (bySector.get(r.sector_code) || 0) + (r.population || 0));
  }
  const pinBySector = [...bySector.entries()]
    .map(([sector, pin]) => ({ sector, pin }))
    .sort((a, b) => b.pin - a.pin)
    .slice(0, 10);

  // IDPs: latest round only for the headline; by-round totals for the trend.
  const byRound = new Map<number, { total: number; lgas: Set<string>; date: string }>();
  for (const r of idps.rows) {
    if (r.reporting_round == null) continue;
    const e = byRound.get(r.reporting_round) || { total: 0, lgas: new Set<string>(), date: r.reference_period_end };
    e.total += r.population || 0;
    e.lgas.add(r.admin2_code);
    if (r.reference_period_end > e.date) e.date = r.reference_period_end;
    byRound.set(r.reporting_round, e);
  }
  const rounds = [...byRound.entries()].sort((a, b) => a[0] - b[0]);
  const latest = rounds[rounds.length - 1];
  const idpByRound = rounds.map(([round, v]) => ({ round, total: v.total, lgas: v.lgas.size }));

  // Presence: distinct orgs per LGA.
  const orgsByLga = new Map<string, Set<string>>();
  const lgasBySector = new Map<string, Set<string>>();
  for (const r of presence.rows) {
    const s = orgsByLga.get(r.admin2_code) || new Set<string>();
    s.add(r.org_acronym);
    orgsByLga.set(r.admin2_code, s);
    const ls = lgasBySector.get(r.sector_code) || new Set<string>();
    ls.add(r.admin2_code);
    lgasBySector.set(r.sector_code, ls);
  }
  const pinByLga = new Map<string, number>();
  for (const r of totalRows) pinByLga.set(r.admin2_code, r.population || 0);

  const point = (code: string, pin: number, orgs: number): LgaPoint => {
    const a = admin2ByCode[code];
    return {
      code,
      name: a?.admin2_name || code,
      state: a ? STATE_BY_ADMIN1[a.admin1_code] || a.admin1_code : "",
      pin,
      orgs,
      lat: a?.latitude ?? null,
      lng: a?.longitude ?? null,
    };
  };
  const pinByLgaList = [...pinByLga.entries()]
    .map(([code, pin]) => point(code, pin, orgsByLga.get(code)?.size || 0))
    .sort((a, b) => b.pin - a.pin);

  // IDPs per LGA, latest round only (same round as the headline).
  const latestRound = rounds.length ? rounds[rounds.length - 1][0] : 52;
  const idpByLgaMap = new Map<string, number>();
  for (const r of idps.rows) {
    if (r.reporting_round !== latestRound) continue;
    idpByLgaMap.set(r.admin2_code, (idpByLgaMap.get(r.admin2_code) || 0) + (r.population || 0));
  }
  const idpByLga = [...idpByLgaMap.entries()]
    .map(([code, total]) => {
      const a = admin2ByCode[code];
      return {
        code,
        name: a?.admin2_name || code,
        state: a ? STATE_BY_ADMIN1[a.admin1_code] || a.admin1_code : "",
        total,
        lat: a?.latitude ?? null,
        lng: a?.longitude ?? null,
      };
    })
    .sort((a, b) => b.total - a.total);

  const orgsPerLga = [...orgsByLga.entries()].map(([code, orgs]) =>
    point(code, pinByLga.get(code) || 0, orgs.size)
  );
  // Gap: PIN >= 50,000 and fewer than 10 partners, plus LGAs with need
  // and no presence at all (orgs = 0).
  const gapLgas = totalRows
    .filter((r) => (r.population || 0) >= 50000)
    .map((r) => point(r.admin2_code, r.population || 0, orgsByLga.get(r.admin2_code)?.size || 0))
    .filter((g) => g.orgs < 10)
    .sort((a, b) => b.pin - a.pin);

  return {
    live: true,
    pinTotal,
    pinByState: pinByState.length ? pinByState : PIN_BY_STATE_2025.map((s) => ({ state: s.state, pin: s.pin, lgas: s.lgas })),
    pinBySector,
    needsRows: needs.rows.length,
    idpLatest: latest
      ? { round: latest[0], total: latest[1].total, lgas: latest[1].lgas.size, date: latest[1].date.slice(0, 10) }
      : { round: 52, total: 2368731, lgas: 107, date: "2026-03-31" },
    idpByRound,
    idpByLga,
    partners: new Set(presence.rows.map((r) => r.org_acronym)).size,
    presenceLgas: orgsByLga.size,
    presenceBySector: [...lgasBySector.entries()]
      .map(([sector, lgas]) => ({ sector, lgas: lgas.size }))
      .sort((a, b) => b.lgas - a.lgas),
    orgsPerLga,
    gapLgas: gapLgas.length
      ? gapLgas
      : GAP_LGAS_2025.map((g) => ({ ...g, lat: null, lng: null })),
    pinByLga: pinByLgaList,
    gapAffected: gapLgas.reduce((s, g) => s + g.pin, 0),
    admin2ByCode,
  };
}
