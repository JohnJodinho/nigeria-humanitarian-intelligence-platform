"use client";
import { useMemo, useState } from "react";
import { ArrowUpDown, Download } from "lucide-react";
import { downloadCsv } from "@/lib/utils";

// Columns are plain serializable descriptors on purpose: the pages that
// render this table are Server Components, and functions cannot be passed
// from a Server Component to a Client Component. Passing `render` / `value`
// functions here crashed /pipeline and /presence with
// "Functions cannot be passed directly to Client Components".
// Formatting is done inside this client component instead.
export type Column = { key: string; label: string; format?: "number" };

function cellValue(row: Record<string, unknown>, key: string): string | number {
  const v = row[key];
  if (typeof v === "number") return v;
  return String(v ?? "");
}

function formatCell(row: Record<string, unknown>, col: Column): string {
  const v = row[col.key];
  if (col.format === "number" && typeof v === "number") return v.toLocaleString("en-US");
  return String(v ?? "");
}

export function DataTable<T extends Record<string, unknown>>({
  title,
  columns,
  rows,
  filename,
  onRowClick,
}: {
  title: string;
  columns: Column[];
  rows: T[];
  filename: string;
  onRowClick?: (row: T) => void;
}) {
  const [sortKey, setSortKey] = useState<string>(columns[0]?.key ?? "");
  const [desc, setDesc] = useState(true);
  const sorted = useMemo(() => {
    if (!sortKey) return rows;
    return [...rows].sort((a, b) => {
      const av = cellValue(a, sortKey);
      const bv = cellValue(b, sortKey);
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return desc ? -cmp : cmp;
    });
  }, [rows, sortKey, desc]);

  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
      <div className="flex items-center justify-between p-4 pb-2">
        <h2 className="text-sm font-semibold">{title} <span className="text-muted-foreground">({rows.length})</span></h2>
        <button
          type="button"
          onClick={() => downloadCsv(filename, rows as Record<string, unknown>[])}
          className="flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs hover:bg-muted"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-t text-left text-xs text-muted-foreground">
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-2">
                <button
                  type="button"
                  onClick={() => {
                    if (sortKey === c.key) setDesc((d) => !d);
                    else {
                      setSortKey(c.key);
                      setDesc(true);
                    }
                  }}
                  className="flex items-center gap-1 hover:text-foreground"
                >
                  {c.label} <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr
              key={i}
              onClick={() => onRowClick?.(row)}
              className="border-t hover:bg-muted/60"
              style={onRowClick ? { cursor: "pointer" } : undefined}
            >
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-2">
                  {formatCell(row, c)}
                </td>
              ))}
            </tr>
          ))}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-6 text-center text-muted-foreground">
                No rows match the current filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
