"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

const COLORS = ["#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed", "#0891b2", "#db2777", "#65a30d", "#ea580c"];

export function TooltipBox({ active, payload, label, formatter }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card p-3 text-xs shadow-lg">
      {label !== undefined && label !== "" && <div className="mb-1 font-semibold">{label}</div>}
      {payload.map((p: any) => (
        <div key={String(p.dataKey ?? p.name)} className="flex justify-between gap-4">
          <span className="text-muted-foreground">{p.name}</span>
          <span className="font-semibold">{formatter ? formatter(p.value) : Number(p.value).toLocaleString("en-US")}</span>
        </div>
      ))}
    </div>
  );
}

export function BarChartCard({ data, xKey, yKey, name }: { data: any[]; xKey: string; yKey: string; name: string }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
          <XAxis dataKey={xKey} fontSize={12} />
          <YAxis fontSize={12} tickFormatter={(v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`)} />
          <Tooltip content={<TooltipBox />} />
          <Bar dataKey={yKey} name={name} radius={[6, 6, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LineChartCard({ data, xKey, yKey, name }: { data: any[]; xKey: string; yKey: string; name: string }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
          <XAxis dataKey={xKey} fontSize={12} />
          <YAxis fontSize={12} tickFormatter={(v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`)} />
          <Tooltip content={<TooltipBox />} />
          <Line type="monotone" dataKey={yKey} name={name} stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutCard({ data, nameKey, valueKey }: { data: any[]; nameKey: string; valueKey: string }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius={60} outerRadius={90} paddingAngle={2}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<TooltipBox />} />
          <Legend fontSize={12} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ScatterCard({ data }: { data: { x: number; y: number; name: string }[] }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
          <XAxis type="number" dataKey="x" name="Partners" fontSize={12} label={{ value: "Operating partners", position: "insideBottom", offset: -4, fontSize: 12 }} />
          <YAxis type="number" dataKey="y" name="PIN" fontSize={12} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
          <ZAxis type="number" range={[60, 200]} />
          <Tooltip content={<TooltipBox />} cursor={{ strokeDasharray: "3 3" }} />
          <Scatter name="LGA" data={data} fill="#dc2626" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
