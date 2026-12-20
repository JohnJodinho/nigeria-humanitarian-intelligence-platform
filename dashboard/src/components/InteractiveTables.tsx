"use client";
import { useState } from "react";
import { DataTable } from "@/components/DataTable";
import { LgaDrawer, type LgaDetail } from "@/components/LgaDrawer";

export type GapRow = { code: string; name: string; state: string; pin: number; orgs: number };

export function GapTable({ rows }: { rows: GapRow[] }) {
  const [selected, setSelected] = useState<LgaDetail | null>(null);
  return (
    <>
      <DataTable<GapRow>
        title="Gap LGAs — PIN 50,000+ and fewer than 10 partners"
        filename="nhip-gap-lgas.csv"
        rows={rows}
        onRowClick={(r) => setSelected(r)}
        columns={[
          { key: "name", label: "LGA" },
          { key: "state", label: "State" },
          { key: "pin", label: "People in need", format: "number" },
          { key: "orgs", label: "Partners", format: "number" },
        ]}
      />
      <LgaDrawer lga={selected} onClose={() => setSelected(null)} />
    </>
  );
}
