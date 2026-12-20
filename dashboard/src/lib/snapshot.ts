// Verified snapshot, 19 Dec 2026, queried from the Supabase database
// (SELECT only) via the Supabase MCP client. Used ONLY as a labelled
// fallback when the live REST fetch is unavailable (no anon key yet, or
// schema `core` not yet exposed). Never presented as live data.
// Source slices: needs = category `total`, sector `INTERSECTORAL`,
// population_status INN; population = gender `all`, age_range `all`.
// Do not sum population across categories/sectors/gender/age — rows overlap.

export const SNAPSHOT_DATE = "19 Dec 2026";
export const SNAPSHOT_LABEL = `Verified snapshot, ${SNAPSHOT_DATE}`;

export const PIN_2025 = 7847048;
export const PIN_2024 = 16028952;
export const PIN_BY_STATE_2025 = [
  { code: "NG008", state: "Borno", pin: 3751949, lgas: 27 },
  { code: "NG002", state: "Adamawa", pin: 2053334, lgas: 21 },
  { code: "NG036", state: "Yobe", pin: 2041765, lgas: 17 },
];
export const PIN_LGAS_2025 = 65;
export const POPULATION_2022 = 216798930;

export const IDP_ROUND_52 = 2368731;
export const IDP_ROUND_52_LGAS = 107;
export const IDP_ROUND_52_DATE = "31 Mar 2026";
export const IDP_ROUND_51 = 2333190;
export const IDP_DISTINCT_LGAS = 336;

export const PARTNERS = 214;
export const PRESENCE_LGAS = 61;
export const PRESENCE_SECTORS = [
  { code: "NUT", lgas: 61 },
  { code: "PRO", lgas: 55 },
  { code: "FSC", lgas: 45 },
  { code: "HEA", lgas: 43 },
  { code: "EDU", lgas: 39 },
  { code: "CCM", lgas: 34 },
  { code: "WSH", lgas: 33 },
  { code: "ERY", lgas: 18 },
  { code: "SHL", lgas: 8 },
];

// Gap definition (project README): PIN >= 50,000 AND fewer than 10
// operating partners. Current DB, 2025 slice: 21 LGAs, 1,861,589 people.
// 2024 slice: 24 LGAs, 5,069,585. The stale card figure 32 / 2.96M is
// NOT used as a current figure anywhere in this app.
export const GAP_2025 = { lgas: 21, affected: 1861589 };
export const GAP_2024 = { lgas: 24, affected: 5069585 };
export const GAP_LGAS_2025 = [
  { code: "NG002002", name: "Fufore", state: "Adamawa", pin: 148405, orgs: 9 },
  { code: "NG036008", name: "Gulani", state: "Yobe", pin: 130718, orgs: 7 },
  { code: "NG002018", name: "Song", state: "Adamawa", pin: 128305, orgs: 9 },
  { code: "NG008012", name: "Hawul", state: "Borno", pin: 117879, orgs: 4 },
  { code: "NG002008", name: "Jada", state: "Adamawa", pin: 116928, orgs: 2 },
  { code: "NG036004", name: "Fika", state: "Yobe", pin: 116346, orgs: 7 },
  { code: "NG002011", name: "Maiha", state: "Adamawa", pin: 111649, orgs: 7 },
  { code: "NG002012", name: "Mayo-Belwa", state: "Adamawa", pin: 93812, orgs: 3 },
  { code: "NG002003", name: "Ganye", state: "Adamawa", pin: 87374, orgs: 3 },
  { code: "NG002001", name: "Demsa", state: "Adamawa", pin: 86977, orgs: 8 },
  { code: "NG002006", name: "Guyuk", state: "Adamawa", pin: 84834, orgs: 5 },
  { code: "NG008027", name: "Shani", state: "Borno", pin: 77466, orgs: 4 },
  { code: "NG008017", name: "Kukawa", state: "Borno", pin: 74000, orgs: 0 },
  { code: "NG036002", name: "Bursari", state: "Yobe", pin: 73793, orgs: 7 },
  { code: "NG008004", name: "Bayo", state: "Borno", pin: 64002, orgs: 2 },
  { code: "NG036010", name: "Karasuwa", state: "Yobe", pin: 63369, orgs: 6 },
  { code: "NG008006", name: "Chibok", state: "Borno", pin: 61359, orgs: 6 },
  { code: "NG002009", name: "Lamurde", state: "Adamawa", pin: 59158, orgs: 9 },
  { code: "NG008010", name: "Guzamala", state: "Borno", pin: 59000, orgs: 0 },
  { code: "NG008018", name: "Kwaya Kusar", state: "Borno", pin: 53518, orgs: 7 },
  { code: "NG002017", name: "Shelleng", state: "Adamawa", pin: 52697, orgs: 4 },
];
export const NO_PRESENCE_LGAS = [
  { code: "NG008001", name: "Abadam", pin: 39430 },
  { code: "NG008010", name: "Guzamala", pin: 59000 },
  { code: "NG008017", name: "Kukawa", pin: 74000 },
  { code: "NG008022", name: "Marte", pin: 41391 },
];

export const PIPELINE_SNAPSHOT = {
  lastRun: "19 Dec 2026, 07:35–07:39 UTC",
  endpoints: 9,
  success: 6,
  warning: 3,
  overall: { success: 671, warning: 246, failure: 6 },
  latestFailure: "8 Dec 2026, 12:56 UTC",
  warnings: [
    { endpoint: "fact_humanitarian_needs", extracted: 45123, inserted: 16677, quarantined: 1015 },
    { endpoint: "fact_idps", extracted: 13289, inserted: 12051, quarantined: 863 },
    { endpoint: "fact_population", extracted: 2052, inserted: 1998, quarantined: 54 },
  ],
  quarantineNote: "Main quarantine reason is missing admin2_code (null).",
};
