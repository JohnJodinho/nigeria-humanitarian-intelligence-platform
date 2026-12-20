"use client";
import { useState } from "react";
import { DataTable } from "@/components/DataTable";
import { LgaDrawer, type LgaDetail } from "@/components/LgaDrawer";
import { fmt } from "@/lib/filters";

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
          { key: "name", label: "LGA", render: (r) => r.name, value: (r) => r.name },
          { key: "state", label: "State", render: (r) => r.state, value: (r) => r.state },
          { key: "pin", label: "People in need", render: (r) => fmt(r.pin), value: (r) => r.pin },
          { key: "orgs", label: "Partners", render: (r) => String(r.orgs), value: (r) => r.orgs },
        ]}
      />
      <LgaDrawer lga={selected} onClose={() => setSelected(null)} />
    </>
  );
}
