// Supabase REST API (PostgREST) client — server-side only.
// Reads schema `core` through the public Data API. No direct Postgres
// connection, no service_role key, no hardcoded key. The anon key comes
// from NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_ANON_KEY. If it is unset,
// every fetch returns { ok: false, error: "missing-key" } and pages fall
// back to the verified snapshot in lib/snapshot.ts, clearly labelled.

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://fusxxjppszljvwfgcfhr.supabase.co";

export function anonKey(): string | null {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    null
  );
}

export type FetchResult<T> = {
  ok: boolean;
  rows: T[];
  error?: "missing-key" | "fetch-failed" | "schema-not-exposed";
  status?: number;
};

const PAGE_SIZE = 1000;
const MAX_PAGES = 40; // 40,000 rows cap, above the largest table (31,590)

export async function fetchTable<T>(
  table: string,
  select: string,
  params: Record<string, string> = {},
  order = "id"
): Promise<FetchResult<T>> {
  const key = anonKey();
  if (!key) return { ok: false, rows: [], error: "missing-key" };
  const rows: T[] = [];
  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const qs = new URLSearchParams({
        select,
        order,
        limit: String(PAGE_SIZE),
        offset: String(page * PAGE_SIZE),
        ...params,
      });
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${qs}`, {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Accept-Profile": "core",
        },
        next: { revalidate: 3600 },
      });
      if (!res.ok) {
        if (res.status === 404 || res.status === 406) {
          return { ok: false, rows, error: "schema-not-exposed", status: res.status };
        }
        return { ok: false, rows, error: "fetch-failed", status: res.status };
      }
      const data = (await res.json()) as T[];
      rows.push(...data);
      if (data.length < PAGE_SIZE) break;
    }
    return { ok: true, rows };
  } catch {
    return { ok: false, rows, error: "fetch-failed" };
  }
}

export type NeedsRow = {
  id: string;
  admin2_code: string;
  sector_code: string;
  category: string;
  population_group: string | null;
  population_status: string | null;
  gender: string | null;
  age_range: string | null;
  population: number;
  reference_period_start: string;
  reference_period_end: string;
};

export type IdpRow = {
  id: string;
  admin2_code: string;
  assessment_type: string | null;
  reporting_round: number | null;
  operation: string | null;
  population: number;
  reference_period_start: string;
  reference_period_end: string;
};

export type PresenceRow = {
  id: string;
  admin2_code: string;
  org_acronym: string;
  sector_code: string;
  reference_period_start: string;
  reference_period_end: string;
};

export type Admin1Row = {
  admin1_code: string;
  admin1_name: string;
  latitude: number | null;
  longitude: number | null;
};

export type Admin2Row = {
  admin2_code: string;
  admin2_name: string;
  admin1_code: string;
  latitude: number | null;
  longitude: number | null;
};

export type SectorRow = { sector_code: string; sector_name: string | null };
export type OrgRow = {
  org_acronym: string;
  org_name: string | null;
  org_type_code: string | null;
  org_type_description: string | null;
};
export type PopulationRow = {
  id: string;
  admin1_code: string;
  year: number;
  gender: string | null;
  age_range: string | null;
  population: number;
};

export const NEEDS_SELECT =
  "id,admin2_code,sector_code,category,population_group,population_status,gender,age_range,population,reference_period_start,reference_period_end";
export const IDP_SELECT =
  "id,admin2_code,assessment_type,reporting_round,operation,population,reference_period_start,reference_period_end";
export const PRESENCE_SELECT =
  "id,admin2_code,org_acronym,sector_code,reference_period_start,reference_period_end";
