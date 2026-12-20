import { loadDashboard, type DashboardData, type LgaPoint } from "./aggregate";
import {
  GAP_2024,
  GAP_2025,
  GAP_LGAS_2025,
  IDP_ROUND_52,
  IDP_ROUND_52_LGAS,
  PARTNERS,
  PIN_2024,
  PIN_2025,
  PIN_BY_STATE_2025,
  PRESENCE_LGAS,
  PRESENCE_SECTORS,
} from "./snapshot";
import { IDP_BY_LGA_52, LGA_POINTS, ORGS_BY_LGA, PIN_BY_LGA_2025 } from "./mapSnapshot";

export type Loaded = { data: DashboardData; live: boolean; error?: string };

function fallbackPoint(code: string, pin: number, orgs: number): LgaPoint {
  const p = LGA_POINTS.find((x) => x.code === code);
  return {
    code,
    name: p?.name || code,
    state: p?.state || "",
    pin,
    orgs,
    lat: p?.lat ?? null,
    lng: p?.lng ?? null,
  };
}

export async function load(period: "2025" | "2024"): Promise<Loaded> {
  try {
    const data = await loadDashboard(period);
    return { data, live: true };
  } catch (e) {
    const error = e instanceof Error ? e.message : "fetch-failed";
    const gap = period === "2025" ? GAP_2025 : GAP_2024;
    // Snapshot fallback: verified 19 Dec 2026 figures, with real LGA
    // centre points from mapSnapshot.ts. The 2024 slice has no per-LGA
    // snapshot, so the map shows the 2025 points and is labelled as such.
    const pinByLga = LGA_POINTS.map((p) =>
      fallbackPoint(p.code, PIN_BY_LGA_2025[p.code] || 0, ORGS_BY_LGA[p.code] || 0)
    ).sort((a, b) => b.pin - a.pin);
    const gapLgas = GAP_LGAS_2025.map((g) => fallbackPoint(g.code, g.pin, g.orgs));
    const idpByLga = Object.entries(IDP_BY_LGA_52)
      .map(([code, total]) => {
        const p = LGA_POINTS.find((x) => x.code === code);
        return {
          code,
          name: p?.name || code,
          state: p?.state || "",
          total,
          lat: p?.lat ?? null,
          lng: p?.lng ?? null,
        };
      })
      .filter((r) => r.lat !== null)
      .sort((a, b) => b.total - a.total);
    const fallback: DashboardData = {
      live: false,
      pinTotal: period === "2025" ? PIN_2025 : PIN_2024,
      pinByState: PIN_BY_STATE_2025.map((s) => ({ state: s.state, pin: s.pin, lgas: s.lgas })),
      pinBySector: [
        { sector: "INTERSECTORAL", pin: period === "2025" ? PIN_2025 : PIN_2024 },
      ],
      needsRows: 31590,
      idpLatest: { round: 52, total: IDP_ROUND_52, lgas: IDP_ROUND_52_LGAS, date: "2026-03-31" },
      idpByRound: [
        { round: 19, total: 1311026, lgas: 0 },
        { round: 51, total: 2333190, lgas: 0 },
        { round: 52, total: IDP_ROUND_52, lgas: IDP_ROUND_52_LGAS },
      ],
      idpByLga,
      partners: PARTNERS,
      presenceLgas: PRESENCE_LGAS,
      presenceBySector: PRESENCE_SECTORS.map((s) => ({ sector: s.code, lgas: s.lgas })),
      orgsPerLga: pinByLga.filter((p) => p.orgs > 0),
      gapLgas,
      pinByLga,
      gapAffected: gap.affected,
      admin2ByCode: {},
    };
    return { data: fallback, live: false, error };
  }
}
