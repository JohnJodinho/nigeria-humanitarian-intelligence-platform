// Leaflet needs the browser (window, document), so the map is loaded
// client-side only. The parent pages stay Server Components.
"use client";
import dynamic from "next/dynamic";
import type { MapLegendItem, MapPoint } from "./MapView";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] w-full items-center justify-center rounded-xl border bg-card text-sm text-muted-foreground sm:h-[420px]">
      Map loading…
    </div>
  ),
});

export function MapCard(props: {
  title: string;
  definition: string;
  points: MapPoint[];
  contextPoints?: MapPoint[];
  legend: MapLegendItem[];
  note?: string;
  page: import("@/lib/mapStyles").MapPage;
}) {
  return <MapView {...props} />;
}
