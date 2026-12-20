// Mapbox basemap styles for the Leaflet maps. Each page has its own
// default style in light and dark mode, so the four maps do not look
// identical. A per-map override is stored in the URL (?mapstyle=...)
// and always wins over the page default.
export type MapStyleId =
  | "streets-v12"
  | "light-v11"
  | "dark-v11"
  | "outdoors-v12"
  | "satellite-v9"
  | "satellite-streets-v12";

export type MapPage = "overview" | "needs" | "displacement" | "presence" | "gaps";

export const MAP_STYLE_OPTIONS: { id: MapStyleId; label: string }[] = [
  { id: "streets-v12", label: "Streets" },
  { id: "light-v11", label: "Light" },
  { id: "dark-v11", label: "Dark" },
  { id: "outdoors-v12", label: "Outdoors" },
  { id: "satellite-streets-v12", label: "Satellite" },
];

export const MAP_STYLE_IDS = MAP_STYLE_OPTIONS.map((o) => o.id);

export function isMapStyleId(v: string | null | undefined): v is MapStyleId {
  return !!v && (MAP_STYLE_IDS as string[]).includes(v);
}

export function mapStyleLabel(id: MapStyleId): string {
  return MAP_STYLE_OPTIONS.find((o) => o.id === id)?.label ?? id;
}

// Default basemap per page, light mode first, dark mode second.
// Overview: streets / dark. Needs: light / dark. Displacement:
// satellite streets (labels over imagery, purple bubbles keep a
// white rim) / dark. Presence: outdoors / dark. Gaps: streets / dark.
export const PAGE_MAP_STYLES: Record<MapPage, { light: MapStyleId; dark: MapStyleId }> = {
  overview: { light: "streets-v12", dark: "dark-v11" },
  needs: { light: "light-v11", dark: "dark-v11" },
  displacement: { light: "satellite-streets-v12", dark: "dark-v11" },
  presence: { light: "outdoors-v12", dark: "dark-v11" },
  gaps: { light: "streets-v12", dark: "dark-v11" },
};

export function defaultMapStyle(page: MapPage, dark: boolean): MapStyleId {
  const d = PAGE_MAP_STYLES[page];
  return dark ? d.dark : d.light;
}

export function resolveMapStyle(page: MapPage, dark: boolean, override: string | null | undefined): MapStyleId {
  return isMapStyleId(override) ? override : defaultMapStyle(page, dark);
}

export function mapTileUrl(style: MapStyleId, token: string): string {
  return `https://api.mapbox.com/styles/v1/mapbox/${style}/tiles/256/{z}/{x}/{y}@2x?access_token=${token}`;
}
