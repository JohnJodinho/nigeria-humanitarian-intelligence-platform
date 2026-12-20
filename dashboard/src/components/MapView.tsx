// Interactive Leaflet map — client only, loaded with ssr: false via MapLazy.
// Points are LGA centre points from core.dim_admin2 latitude/longitude.
// No LGA boundaries are drawn and none are invented: each bubble sits on
// the LGA's recorded centre point. Tiles are Mapbox, read from the
// NEXT_PUBLIC_MAPBOX_TOKEN environment variable at runtime. No token is
// hardcoded here: if the variable is not set in Vercel, the map shows a
// clear message instead of grey tiles.
//
// Each page has its own default basemap (see lib/mapStyles.ts) and the
// basemap follows the app's dark/light theme. A per-map style override
// is kept in the URL (?mapstyle=streets-v12 …) so a copied link reopens
// the same map style. Bubbles are area-scaled (radius by square root),
// capped smaller on mobile, and clustered into count bubbles at low
// zoom so they do not collapse into one blob. The map is fitted tightly
// to the BAY states and panning is bounded there. scrollWheelZoom is off
// so the page can still be scrolled on mobile; pinch zoom and +/- work.
"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import "leaflet/dist/leaflet.css";
import {
  MAP_STYLE_OPTIONS,
  defaultMapStyle,
  mapStyleLabel,
  mapTileUrl,
  resolveMapStyle,
  type MapPage,
  type MapStyleId,
} from "@/lib/mapStyles";

export type MapPoint = {
  code: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  value: number;
  valueLabel: string;
  detail?: string;
  color: string;
  highlight?: boolean;
};

export type MapLegendItem = { color: string; label: string };

// BAY states, from the actual LGA centre points. The map is fitted to
// these bounds (with a small pad) and panning is kept inside them, so
// the view never drifts out to all of West Africa.
const BAY_BOUNDS: [[number, number], [number, number]] = [
  [9.0, 10.6],
  [14.2, 15.2],
];

function bubbleRadius(value: number, max: number, mobile: boolean): number {
  const cap = mobile ? 18 : 24;
  const r = 4 + 14 * Math.sqrt(Math.max(value, 0) / Math.max(max, 1));
  return Math.min(Math.max(r, 4), cap);
}

export default function MapView({
  title,
  definition,
  points,
  contextPoints = [],
  legend,
  note,
  page,
}: {
  title: string;
  definition: string;
  points: MapPoint[];
  contextPoints?: MapPoint[];
  legend: MapLegendItem[];
  note?: string;
  page: MapPage;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const layerRef = useRef<any>(null);
  const tileRef = useRef<any>(null);
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [tokenMissing, setTokenMissing] = useState(false);
  const [zoom, setZoom] = useState(7);
  const [dark, setDark] = useState(false);
  const [override, setOverride] = useState<MapStyleId | null>(null);

  // Follow the app theme: Nav toggles the `dark` class on <html>.
  useEffect(() => {
    const read = () => {
      setDark(document.documentElement.classList.contains("dark"));
      const sp = new URLSearchParams(window.location.search);
      const m = sp.get("mapstyle");
      setOverride(m && (MAP_STYLE_OPTIONS as { id: string }[]).some((o) => o.id === m) ? (m as MapStyleId) : null);
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("popstate", read);
    return () => {
      obs.disconnect();
      window.removeEventListener("popstate", read);
    };
  }, []);

  const style: MapStyleId = override ?? defaultMapStyle(page, dark);

  const setStyle = (next: MapStyleId | null) => {
    const sp = new URLSearchParams(window.location.search);
    if (next) sp.set("mapstyle", next);
    else sp.delete("mapstyle");
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setOverride(next);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current || mapRef.current) return;
      const map = L.map(ref.current, {
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: true,
        minZoom: 6,
        maxBounds: L.latLngBounds(BAY_BOUNDS),
        maxBoundsViscosity: 0.8,
      }).setView([11.4, 12.9], 7);
      map.on("zoomend", () => setZoom(map.getZoom()));
      mapRef.current = map;
      layerRef.current = L.layerGroup().addTo(map);
      setReady(true);
    })();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerRef.current = null;
        tileRef.current = null;
      }
    };
  }, []);

  // Swap the tile layer when the style (or theme) changes. Bubble layers
  // are Leaflet layers, not style layers, so they survive the swap.
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    (async () => {
      const L = (await import("leaflet")).default;
      const map = mapRef.current;
      if (tileRef.current) {
        map.removeLayer(tileRef.current);
        tileRef.current = null;
      }
      const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
      if (!token) {
        setTokenMissing(true);
        return;
      }
      setTokenMissing(false);
      tileRef.current = L.tileLayer(mapTileUrl(style, token), {
        maxZoom: 19,
        tileSize: 256,
        attribution:
          '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
    })();
  }, [ready, style]);

  useEffect(() => {
    if (!ready || !mapRef.current || !layerRef.current) return;
    (async () => {
      const L = (await import("leaflet")).default;
      const layer = layerRef.current;
      layer.clearLayers();
      const all = [...contextPoints, ...points];
      if (all.length === 0) return;
      const mobile = typeof window !== "undefined" && window.innerWidth < 640;
      const max = Math.max(...points.map((p) => p.value), 1);
      const popup = (p: MapPoint) => {
        const lines = [`<strong>${p.name}</strong> (${p.state})`, `${p.valueLabel}: <strong>${p.value.toLocaleString("en-US")}</strong>`];
        if (p.detail) lines.push(p.detail);
        return lines.join("<br>");
      };
      const addBubble = (p: MapPoint, radius: number, isContext: boolean) => {
        const marker = L.circleMarker([p.lat, p.lng], {
          radius,
          color: "#ffffff",
          weight: 1.5,
          opacity: 0.9,
          fillColor: p.highlight ? "#dc2626" : p.color,
          fillOpacity: isContext ? 0.35 : 0.7,
        });
        marker.bindTooltip(popup(p), { direction: "top", offset: [0, -6] });
        marker.bindPopup(popup(p));
        marker.addTo(layer);
      };
      // At low zoom the 65-107 centre points overlap into one blob, so
      // group nearby points into count bubbles; tapping one zooms in.
      // At zoom 8 and above every LGA gets its own bubble.
      if (zoom < 8) {
        const cells = new Map<string, { lat: number; lng: number; count: number; total: number; color: string; names: string[]; first: MapPoint }>();
        for (const p of points) {
          const key = `${Math.round(p.lat * 2) / 2},${Math.round(p.lng * 2) / 2}`;
          const c = cells.get(key) || { lat: 0, lng: 0, count: 0, total: 0, color: p.color, names: [], first: p };
          c.lat += p.lat;
          c.lng += p.lng;
          c.count += 1;
          c.total += p.value;
          c.names.push(p.name);
          cells.set(key, c);
        }
        for (const c of cells.values()) {
          const lat = c.lat / c.count;
          const lng = c.lng / c.count;
          if (c.count === 1) {
            addBubble(c.first, bubbleRadius(c.first.value, max, mobile), false);
            continue;
          }
          const marker = L.circleMarker([lat, lng], {
            radius: Math.min(10 + c.count * 2, mobile ? 18 : 24),
            color: "#ffffff",
            weight: 1.5,
            opacity: 0.9,
            fillColor: c.color,
            fillOpacity: 0.7,
          });
          marker.bindTooltip(`<strong>${c.count} LGAs</strong><br>${c.names.slice(0, 5).join(", ")}${c.count > 5 ? ", …" : ""}<br>Tap to zoom in`);
          marker.on("click", () => mapRef.current.setView([lat, lng], Math.min(zoom + 2, 10)));
          marker.addTo(layer);
        }
        for (const p of contextPoints) addBubble(p, 3.5, true);
      } else {
        for (const p of all) {
          const isContext = !p.highlight && contextPoints.includes(p);
          addBubble(p, isContext ? 3.5 : bubbleRadius(p.value, max, mobile), isContext);
        }
      }
      const bounds = L.latLngBounds(all.map((p) => [p.lat, p.lng] as [number, number]));
      if (all.length === 1) mapRef.current.setView([all[0].lat, all[0].lng], 9);
      else mapRef.current.fitBounds(bounds.pad(0.08), { maxZoom: 8 });
    })();
  }, [ready, points, contextPoints, zoom]);

  return (
    <section className="rounded-xl border bg-card p-4 shadow-sm">
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-1 text-xs text-muted-foreground">{definition}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Map style">
        <span className="mr-1 text-xs text-muted-foreground">Map style:</span>
        {MAP_STYLE_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setStyle(o.id)}
            aria-pressed={style === o.id && !!override}
            className={`min-h-[32px] rounded-full border px-2.5 py-1 text-xs ${style === o.id ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}
          >
            {o.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setStyle(null)}
          className={`min-h-[32px] rounded-full border px-2.5 py-1 text-xs ${override ? "hover:bg-muted" : "border-primary bg-primary text-primary-foreground"}`}
        >
          Auto ({dark ? "Dark" : "Light"})
        </button>
        <span className="ml-1 text-xs text-muted-foreground">Now: {mapStyleLabel(style)}</span>
      </div>
      <div className="relative mt-3 h-[320px] w-full overflow-hidden rounded-lg border sm:h-[420px]">
        <div ref={ref} className="h-full w-full" aria-label={title} />
        {tokenMissing && (
          <div className="absolute inset-x-0 top-0 z-10 bg-amber-100 px-3 py-2 text-center text-xs font-medium text-amber-900 dark:bg-amber-900 dark:text-amber-100">
            Map tiles unavailable: the Mapbox token is not set yet. Add NEXT_PUBLIC_MAPBOX_TOKEN in Vercel and redeploy.
          </div>
        )}
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted text-sm text-muted-foreground">
            Map loading…
          </div>
        )}
        {ready && points.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-card/90 p-4 text-center text-sm text-muted-foreground">
            No LGAs match the current filters.
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        {legend.map((item) => (
          <span key={item.label} className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full border" style={{ backgroundColor: item.color }} />
            {item.label}
          </span>
        ))}
        <span>Bubble size = value. Tap a bubble for the exact figure. At low zoom nearby LGAs group into count bubbles — tap one to zoom in.</span>
      </div>
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
    </section>
  );
}
