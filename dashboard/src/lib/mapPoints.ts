// Convert server-side LGA rows into serialisable map points.
// Rows without coordinates are dropped — never guessed.
import type { LgaPoint } from "./aggregate";
import type { MapPoint } from "@/components/MapView";

const STATE_COLORS: Record<string, string> = {
  Borno: "#2563eb",
  Adamawa: "#059669",
  Yobe: "#d97706",
};

export function stateColor(state: string): string {
  return STATE_COLORS[state] || "#64748b";
}

function base(r: { code: string; name: string; state: string; lat: number | null; lng: number | null }): MapPoint | null {
  if (r.lat === null || r.lng === null) return null;
  return {
    code: r.code,
    name: r.name,
    state: r.state,
    lat: r.lat,
    lng: r.lng,
    value: 0,
    valueLabel: "",
    color: stateColor(r.state),
  };
}

export function pinPoints(rows: LgaPoint[]): MapPoint[] {
  return rows.flatMap((r) => {
    const p = base(r);
    return p ? [{ ...p, value: r.pin, valueLabel: "People in need" }] : [];
  });
}

export function gapPoints(rows: LgaPoint[]): MapPoint[] {
  return rows.flatMap((r) => {
    const p = base(r);
    return p
      ? [{ ...p, value: r.pin, valueLabel: "People in need", color: "#dc2626", highlight: true, detail: `${r.orgs} operating partner${r.orgs === 1 ? "" : "s"}` }]
      : [];
  });
}

export function idpPoints(
  rows: { code: string; name: string; state: string; total: number; lat: number | null; lng: number | null }[]
): MapPoint[] {
  return rows.flatMap((r) => {
    const p = base(r);
    return p ? [{ ...p, value: r.total, valueLabel: "Displaced people", color: "#7c3aed" }] : [];
  });
}

export function presencePoints(rows: LgaPoint[]): MapPoint[] {
  return rows.flatMap((r) => {
    const p = base(r);
    return p
      ? [
          {
            ...p,
            value: r.orgs,
            valueLabel: "Operating partners",
            color: "#059669",
            detail: r.pin ? `People in need: ${r.pin.toLocaleString("en-US")}` : undefined,
          },
        ]
      : [];
  });
}
