// Interactive Leaflet map — client only, loaded with ssr: false via MapLazy.
// Points are LGA centre points from core.dim_admin2 latitude/longitude.
// No LGA boundaries are drawn and none are invented: each bubble sits on
// the LGA's recorded centre point. Tiles are Mapbox Streets v12
// (https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/256/{z}/{x}/{y}@2x),
// read from the NEXT_PUBLIC_MAPBOX_TOKEN environment variable at runtime.
// No token is hardcoded here: if the variable is not set in Vercel, the
// map shows a clear message instead of grey tiles. scrollWheelZoom is off
// so the page can still be scrolled on mobile; pinch zoom and the +/- buttons work.
"use client";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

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

export default function MapView({
  title,
  definition,
  points,
  contextPoints = [],
  legend,
  note,
}: {
  title: string;
  definition: string;
  points: MapPoint[];
  contextPoints?: MapPoint[];
  legend: MapLegendItem[];
  note?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const layerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [tokenMissing, setTokenMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current || mapRef.current) return;
      const map = L.map(ref.current, {
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: true,
      }).setView([10.9, 12.4], 7);
      const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
      if (token) {
        L.tileLayer(
          `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/256/{z}/{x}/{y}@2x?access_token=${token}`,
          {
            maxZoom: 19,
            tileSize: 256,
            attribution:
              '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          }
        ).addTo(map);
      } else {
        setTokenMissing(true);
      }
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
      }
    };
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current || !layerRef.current) return;
    (async () => {
      const L = (await import("leaflet")).default;
      const layer = layerRef.current;
      layer.clearLayers();
      const all = [...contextPoints, ...points];
      if (all.length === 0) return;
      const max = Math.max(...points.map((p) => p.value), 1);
      for (const p of all) {
        const isContext = !p.highlight && contextPoints.includes(p);
        const r = isContext ? 4 : 5 + 15 * Math.sqrt(Math.max(p.value, 0) / max);
        const marker = L.circleMarker([p.lat, p.lng], {
          radius: Math.min(Math.max(r, 4), 22),
          color: p.highlight ? "#dc2626" : p.color,
          weight: p.highlight ? 2 : 1,
          fillColor: p.color,
          fillOpacity: isContext ? 0.35 : 0.75,
        });
        const lines = [`<strong>${p.name}</strong> (${p.state})`, `${p.valueLabel}: <strong>${p.value.toLocaleString("en-US")}</strong>`];
        if (p.detail) lines.push(p.detail);
        marker.bindTooltip(lines.join("<br>"), { direction: "top", offset: [0, -6] });
        marker.bindPopup(lines.join("<br>"));
        marker.addTo(layer);
      }
      const bounds = L.latLngBounds(all.map((p) => [p.lat, p.lng] as [number, number]));
      if (all.length === 1) mapRef.current.setView([all[0].lat, all[0].lng], 9);
      else mapRef.current.fitBounds(bounds.pad(0.15));
    })();
  }, [ready, points, contextPoints]);

  return (
    <section className="rounded-xl border bg-card p-4 shadow-sm">
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-1 text-xs text-muted-foreground">{definition}</p>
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
        <span>Bubble size = value. Tap a bubble for the exact figure.</span>
      </div>
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
    </section>
  );
}
