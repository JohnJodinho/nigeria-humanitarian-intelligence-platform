import { loadDashboard, type DashboardData } from "./aggregate";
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

export type Loaded = { data: DashboardData; live: boolean; error?: string };

export async function load(period: "2025" | "2024"): Promise<Loaded> {
  try {
    const data = await loadDashboard(period);
    return { data, live: true };
  } catch (e) {
    const error = e instanceof Error ? e.message : "fetch-failed";
    const gap = period === "2025" ? GAP_2025 : GAP_2024;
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
      partners: PARTNERS,
      presenceLgas: PRESENCE_LGAS,
      presenceBySector: PRESENCE_SECTORS.map((s) => ({ sector: s.code, lgas: s.lgas })),
      orgsPerLga: GAP_LGAS_2025,
      gapLgas: period === "2025" ? GAP_LGAS_2025 : GAP_LGAS_2025,
      gapAffected: gap.affected,
      admin2ByCode: {},
    };
    return { data: fallback, live: false, error };
  }
}
