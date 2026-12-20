export type Filters = {
  period: "2025" | "2024";
  state: string; // "" = all, else Borno | Adamawa | Yobe
  sector: string;
  category: string;
  group: string;
  gender: string;
  age: string;
  round: string;
  orgType: string;
  q: string;
  mapstyle: string; // "" = auto (page default, follows dark/light theme)
};

export const DEFAULT_FILTERS: Filters = {
  period: "2025",
  state: "",
  sector: "",
  category: "",
  group: "",
  gender: "",
  age: "",
  round: "",
  orgType: "",
  q: "",
  mapstyle: "",
};

export function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const one = (k: string) => {
    const v = sp[k];
    return typeof v === "string" ? v : "";
  };
  return {
    period: one("period") === "2024" ? "2024" : "2025",
    state: one("state"),
    sector: one("sector"),
    category: one("category"),
    group: one("group"),
    gender: one("gender"),
    age: one("age"),
    round: one("round"),
    orgType: one("orgType"),
    q: one("q"),
    mapstyle: one("mapstyle"),
  };
}

export function activeChips(f: Filters): string[] {
  const chips: string[] = [`Period ${f.period}`];
  if (f.state) chips.push(`State: ${f.state}`);
  if (f.sector) chips.push(`Sector: ${f.sector}`);
  if (f.category) chips.push(`Category: ${f.category}`);
  if (f.group) chips.push(`Group: ${f.group}`);
  if (f.gender) chips.push(`Gender: ${f.gender}`);
  if (f.age) chips.push(`Age: ${f.age}`);
  if (f.round) chips.push(`Round: ${f.round}`);
  if (f.orgType) chips.push(`Org type: ${f.orgType}`);
  if (f.q) chips.push(`Search: ${f.q}`);
  if (f.mapstyle) chips.push(`Map: ${f.mapstyle}`);
  return chips;
}

export function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

export function stateCode(state: string): string {
  return state === "Borno" ? "NG008" : state === "Adamawa" ? "NG002" : state === "Yobe" ? "NG036" : "";
}
