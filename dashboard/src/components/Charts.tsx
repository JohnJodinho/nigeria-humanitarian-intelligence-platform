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

const compactMoney = (v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`);

export function BarChartCard({ data, xKey, yKey, name }: { data: any[]; xKey: string; yKey: string; name: string }) {
  // One hue for every bar. The old rainbow (a different colour per bar)
  // made the 52-round IDP chart unreadable and passed no information:
  // the bar's height already carries the value.
  return (
    <div className="h-56 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
          <XAxis dataKey={xKey} fontSize={11} interval="preserveStartEnd" minTickGap={16} tickMargin={4} />
          <YAxis fontSize={11} width={40} tickFormatter={compactMoney} />
          <Tooltip content={<TooltipBox />} />
          <Bar dataKey={yKey} name={name} fill="#2563eb" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LineChartCard({ data, xKey, yKey, name }: { data: any[]; xKey: string; yKey: string; name: string }) {
  // Thin line, no dots and sparse x labels when there are many points —
  // the IDP round series has 50+ rounds and the labels used to overlap
  // into an unreadable band on mobile.
  const many = data.length > 12;
  return (
    <div className="h-56 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
          <XAxis
            dataKey={xKey}
            fontSize={11}
            interval="preserveStartEnd"
            minTickGap={32}
            tickMargin={4}
            tickFormatter={(v: string) => String(v).replace(/^Round\s*/i, "")}
          />
          <YAxis fontSize={11} width={40} tickFormatter={compactMoney} />
          <Tooltip content={<TooltipBox />} />
          <Line
            type="monotone"
            dataKey={yKey}
            name={name}
            stroke="#2563eb"
            strokeWidth={1.5}
            dot={many ? false : { r: 2 }}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutCard({ data, nameKey, valueKey }: { data: any[]; nameKey: string; valueKey: string }) {
  return (
    <div className="h-64 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius={55} outerRadius={85} paddingAngle={2}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<TooltipBox />} />
          <Legend
            verticalAlign="bottom"
            align="center"
            layout="horizontal"
            wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ScatterCard({ data }: { data: { x: number; y: number; name: string }[] }) {
  return (
    <div className="h-64 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 4, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
          <XAxis type="number" dataKey="x" name="Partners" fontSize={11} label={{ value: "Operating partners", position: "insideBottom", offset: -4, fontSize: 11 }} />
          <YAxis type="number" dataKey="y" name="PIN" fontSize={11} width={40} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
          <ZAxis type="number" range={[60, 200]} />
          <Tooltip content={<TooltipBox />} cursor={{ strokeDasharray: "3 3" }} />
          <Scatter name="LGA" data={data} fill="#dc2626" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
