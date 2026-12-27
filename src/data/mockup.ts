/* ============================================================
   Mockup data port — mirrors waterpedia_um_interactive_hi_fi_mockup.html
   ============================================================ */

export const MOCKUP_MONTHS = [
  "Sep 25", "Oct 25", "Nov 25", "Dec 25", "Jan 26", "Feb 26", "Mar 26",
  "Apr 26", "May 26", "Jun 26", "Jul 26", "Aug 26", "Sep 26", "Oct 26", "Nov 26",
];

export type MockupStatus = "ok" | "dropped" | "gap";

export type MockupStation = {
  id: string;
  name: string;
  body: "UM Green Belt wetland" | "Varsity Lake";
  coords: string;
  x: number;
  y: number;
  cls: "I" | "II" | "III" | "IV" | "V" | "NA";
  status: MockupStatus;
  lastUpdated: string;
  wqi: number | null;
  doVal: number;
  doSat: string;
  doDelta: string;
  ph: number | null;
  nh3n: number;
  cod: number;
  bod: number;
  tss: number;
  color: string;
  alert: string | null;
  spark: (number | null)[];
  doSeries: (number | null)[];
  summary: { mean: number; median: number; min: number; max: number; monsoon: number; dry: number; comp: string };
};

export const MOCKUP_STATIONS: MockupStation[] = [
  {
    id: "GB-01", name: "Green Belt inlet", body: "UM Green Belt wetland", coords: "3.12018, 101.65610",
    x: 96, y: 222, cls: "II", status: "ok", lastUpdated: "3 Nov 2026", wqi: 80.7,
    doVal: 5.9, doSat: "72% sat.", doDelta: "▼ 10% vs Oct 26", ph: 7.1, nh3n: 0.30, cod: 25, bod: 1.1, tss: 14,
    color: "#2DD4BF", alert: null,
    spark: [83.2, 82.8, 84.0, 83.4, 81.9, 80.7],
    doSeries: [6.5, 6.6, 6.1, 6.2, 6.3, 6.1, 6.0, 6.6, 6.5, 6.4, 6.4, 6.5, 6.6, 6.4, 5.9],
    summary: { mean: 6.2, median: 6.3, min: 5.8, max: 6.6, monsoon: 5.8, dry: 6.3, comp: "96%" },
  },
  {
    id: "GB-02", name: "Wetland cell A", body: "UM Green Belt wetland", coords: "3.11992, 101.65662",
    x: 198, y: 192, cls: "III", status: "dropped", lastUpdated: "3 Nov 2026", wqi: 75.7,
    doVal: 5.1, doSat: "63% sat.", doDelta: "▼ 12% vs Oct 26", ph: 6.9, nh3n: 0.30, cod: 31, bod: 1.4, tss: 21,
    color: "#3B82F6", alert: "Class II dropped to III · Pulled down by low DO & COD rise",
    spark: [79.5, 79.1, 79.2, 78.5, 76.9, 75.7],
    doSeries: [5.7, 5.8, 5.2, 5.3, 5.4, 5.3, 5.2, 5.8, 5.7, 5.6, 5.6, 5.6, 5.7, 5.8, 5.1],
    summary: { mean: 5.4, median: 5.6, min: 5.0, max: 5.8, monsoon: 5.1, dry: 5.6, comp: "93%" },
  },
  {
    id: "GB-03", name: "Wetland mid-reach", body: "UM Green Belt wetland", coords: "3.11960, 101.65705",
    x: 288, y: 248, cls: "III", status: "ok", lastUpdated: "3 Nov 2026", wqi: 65.1,
    doVal: 4.0, doSat: "49% sat.", doDelta: "▼ 15% vs Oct 26", ph: 6.7, nh3n: 0.60, cod: 38, bod: 1.9, tss: 32,
    color: "#EE9B46", alert: null,
    spark: [70.1, 69.5, 69.2, 68.2, 66.8, 65.1],
    doSeries: [4.8, 4.9, 4.3, 4.3, 4.3, 4.3, 4.2, 4.8, 4.6, 4.6, 4.5, 4.5, 4.6, 4.7, 4.0],
    summary: { mean: 4.5, median: 4.6, min: 4.0, max: 4.9, monsoon: 4.3, dry: 4.6, comp: "92%" },
  },
  {
    id: "GB-04", name: "Wetland outlet", body: "UM Green Belt wetland", coords: "3.11935, 101.65750",
    x: 382, y: 248, cls: "III", status: "dropped", lastUpdated: "3 Nov 2026", wqi: 62.4,
    doVal: 3.4, doSat: "41% sat.", doDelta: "▼ 21% vs Oct 26", ph: 6.6, nh3n: 0.65, cod: 41, bod: 2.2, tss: 35,
    color: "#EF4444", alert: "Class II dropped to III · Pulled down by low DO",
    spark: [72.0, 70.4, 68.1, 66.5, 64.9, 62.4],
    doSeries: [4.2, 4.3, 3.7, 3.7, 3.7, 3.6, 3.5, 4.0, 3.9, 3.8, 3.7, 3.7, 3.7, 3.7, 3.4],
    summary: { mean: 3.8, median: 3.7, min: 3.4, max: 4.3, monsoon: 3.7, dry: 3.9, comp: "95%" },
  },
  {
    id: "VL-01", name: "Lake inlet", body: "Varsity Lake", coords: "3.11912, 101.65798",
    x: 488, y: 256, cls: "II", status: "ok", lastUpdated: "3 Nov 2026", wqi: 77.8,
    doVal: 5.5, doSat: "68% sat.", doDelta: "▼ 5% vs Oct 26", ph: 7.0, nh3n: 0.28, cod: 26, bod: 1.2, tss: 16,
    color: "#A78BFA", alert: null,
    spark: [79.1, 78.6, 78.0, 77.4, 78.2, 77.8],
    doSeries: [5.9, 6.0, 5.5, 5.6, 5.6, 5.5, 5.4, 6.0, 5.9, 5.8, 5.8, 5.8, 5.9, 6.0, 5.5],
    summary: { mean: 5.7, median: 5.8, min: 5.4, max: 6.0, monsoon: 5.5, dry: 5.8, comp: "94%" },
  },
  {
    id: "VL-02", name: "North basin", body: "Varsity Lake", coords: "3.11968, 101.65845",
    x: 576, y: 178, cls: "NA", status: "gap", lastUpdated: "15 Jun 2026", wqi: null,
    doVal: 5.9, doSat: "No recent", doDelta: "Probe fault (Jul–Nov)", ph: 7.1, nh3n: 0.24, cod: 22, bod: 1.0, tss: 12,
    color: "#94A3B8", alert: "Missing Jul–Nov 2026 readings due to field probe fault.",
    spark: [80.2, 79.8, 79.5, 79.1, null, null],
    doSeries: [6.2, 6.3, 5.8, 5.9, 5.9, 5.8, 5.7, 6.3, 6.2, 6.1, null, null, null, null, null],
    summary: { mean: 6.0, median: 6.0, min: 5.7, max: 6.3, monsoon: 5.8, dry: 6.2, comp: "67%" },
  },
  {
    id: "VL-03", name: "Mid-lake", body: "Varsity Lake", coords: "3.11895, 101.65880",
    x: 636, y: 262, cls: "II", status: "ok", lastUpdated: "3 Nov 2026", wqi: 81.2,
    doVal: 6.1, doSat: "74% sat.", doDelta: "▲ 2% vs Oct 26", ph: 7.2, nh3n: 0.22, cod: 19, bod: 0.9, tss: 11,
    color: "#10B981", alert: null,
    spark: [80.4, 80.8, 81.0, 80.9, 80.5, 81.2],
    doSeries: [6.4, 6.5, 5.9, 6.0, 6.1, 6.0, 5.9, 6.5, 6.4, 6.3, 6.3, 6.3, 6.4, 6.4, 6.1],
    summary: { mean: 6.2, median: 6.3, min: 5.9, max: 6.5, monsoon: 6.0, dry: 6.4, comp: "97%" },
  },
  {
    id: "VL-04", name: "South basin", body: "Varsity Lake", coords: "3.11830, 101.65840",
    x: 562, y: 330, cls: "II", status: "ok", lastUpdated: "3 Nov 2026", wqi: 79.4,
    doVal: 5.8, doSat: "70% sat.", doDelta: "— unchanged", ph: 7.0, nh3n: 0.25, cod: 22, bod: 1.1, tss: 13,
    color: "#EC4899", alert: null,
    spark: [79.0, 79.2, 79.6, 79.1, 79.4, 79.4],
    doSeries: [6.0, 6.1, 5.6, 5.7, 5.7, 5.6, 5.6, 6.1, 6.0, 5.9, 5.9, 5.9, 6.0, 6.0, 5.8],
    summary: { mean: 5.9, median: 5.9, min: 5.6, max: 6.1, monsoon: 5.7, dry: 6.0, comp: "95%" },
  },
  {
    id: "VL-05", name: "Lab effluent", body: "Varsity Lake", coords: "3.11942, 101.65938",
    x: 726, y: 214, cls: "IV", status: "dropped", lastUpdated: "3 Nov 2026", wqi: 54.8,
    doVal: 3.1, doSat: "38% sat.", doDelta: "▼ 19% vs Oct 26", ph: 6.3, nh3n: 0.92, cod: 52, bod: 3.0, tss: 44,
    color: "#06B6D4", alert: "Elevated COD & NH₃-N near lab discharge outlet",
    spark: [63.2, 61.5, 59.8, 57.6, 56.2, 54.8],
    doSeries: [3.9, 4.0, 3.4, 3.5, 3.4, 3.3, 3.2, 3.7, 3.6, 3.5, 3.4, 3.4, 3.4, 3.5, 3.1],
    summary: { mean: 3.5, median: 3.4, min: 3.1, max: 4.0, monsoon: 3.4, dry: 3.6, comp: "91%" },
  },
];

export type MockupArchiveRow = {
  date: string;
  dateLabel: string;
  station: string;
  name: string;
  cls: string;
  wqi: number | null;
  ph: number | null;
  doVal: number | null;
  bod: number | null;
  cod: number | null;
  tss: number | null;
  nh3n: number | null;
  method: "Lab" | "Probe";
  qa: "Verified" | "Suspect" | "Missing";
  access: "Public" | "Embargo" | "Restricted";
  comp: number;
};

export const MOCKUP_ARCHIVE_RECORDS: MockupArchiveRow[] = [
  { date: "2026-09-08", dateLabel: "8 Sept 2026", station: "GB-01", name: "Green Belt inlet", cls: "II", wqi: 84.0, ph: 7.2, doVal: 6.4, bod: 0.9, cod: 20, tss: 12, nh3n: 0.20, method: "Probe", qa: "Verified", access: "Public", comp: 96 },
  { date: "2026-10-06", dateLabel: "6 Oct 2026", station: "GB-01", name: "Green Belt inlet", cls: "II", wqi: 83.4, ph: 7.1, doVal: 6.6, bod: 0.9, cod: 20, tss: 13, nh3n: 0.20, method: "Lab", qa: "Verified", access: "Public", comp: 96 },
  { date: "2026-11-03", dateLabel: "3 Nov 2026", station: "GB-01", name: "Green Belt inlet", cls: "II", wqi: 80.7, ph: 7.1, doVal: 5.9, bod: 1.1, cod: 25, tss: 14, nh3n: 0.30, method: "Lab", qa: "Verified", access: "Public", comp: 96 },
  { date: "2026-09-08", dateLabel: "8 Sept 2026", station: "GB-02", name: "Wetland cell A", cls: "II", wqi: 79.2, ph: 7.0, doVal: 5.7, bod: 1.2, cod: 26, tss: 17, nh3n: 0.20, method: "Probe", qa: "Verified", access: "Public", comp: 93 },
  { date: "2026-10-06", dateLabel: "6 Oct 2026", station: "GB-02", name: "Wetland cell A", cls: "II", wqi: 78.5, ph: 6.9, doVal: 5.8, bod: 1.2, cod: 26, tss: 18, nh3n: 0.20, method: "Lab", qa: "Verified", access: "Public", comp: 93 },
  { date: "2026-11-03", dateLabel: "3 Nov 2026", station: "GB-02", name: "Wetland cell A", cls: "III", wqi: 75.7, ph: 6.9, doVal: 5.1, bod: 1.4, cod: 31, tss: 21, nh3n: 0.30, method: "Lab", qa: "Verified", access: "Public", comp: 93 },
  { date: "2026-09-08", dateLabel: "8 Sept 2026", station: "GB-03", name: "Wetland mid-reach", cls: "III", wqi: 69.2, ph: 6.8, doVal: 4.6, bod: 1.7, cod: 33, tss: 28, nh3n: 0.50, method: "Probe", qa: "Verified", access: "Embargo", comp: 92 },
  { date: "2026-10-06", dateLabel: "6 Oct 2026", station: "GB-03", name: "Wetland mid-reach", cls: "III", wqi: 68.2, ph: 6.7, doVal: 4.7, bod: 1.8, cod: 33, tss: 30, nh3n: 0.50, method: "Lab", qa: "Verified", access: "Embargo", comp: 92 },
  { date: "2026-11-03", dateLabel: "3 Nov 2026", station: "GB-03", name: "Wetland mid-reach", cls: "III", wqi: 65.1, ph: 6.7, doVal: 4.0, bod: 1.9, cod: 38, tss: 32, nh3n: 0.60, method: "Lab", qa: "Verified", access: "Embargo", comp: 92 },
  { date: "2026-11-03", dateLabel: "3 Nov 2026", station: "GB-04", name: "Wetland outlet", cls: "III", wqi: 62.4, ph: 6.6, doVal: 3.4, bod: 2.2, cod: 41, tss: 35, nh3n: 0.65, method: "Lab", qa: "Verified", access: "Public", comp: 95 },
  { date: "2026-10-06", dateLabel: "6 Oct 2026", station: "VL-05", name: "Lab effluent", cls: "IV", wqi: 54.8, ph: 9.8, doVal: 3.1, bod: 3.0, cod: 52, tss: 44, nh3n: 0.92, method: "Probe", qa: "Suspect", access: "Restricted", comp: 91 },
  { date: "2026-11-03", dateLabel: "3 Nov 2026", station: "VL-02", name: "North basin", cls: "NA", wqi: null, ph: null, doVal: null, bod: null, cod: null, tss: null, nh3n: null, method: "Probe", qa: "Missing", access: "Public", comp: 67 },
];

export type MockupParam = "WQI" | "DO" | "NH3N" | "COD" | "BOD";

export const MOCKUP_PARAM_CONFIG: Record<
  MockupParam,
  { label: string; min: number; max: number; ticks: number[]; threshold: number; thLabel: string; unit: string }
> = {
  WQI: { label: "WQI", min: 0, max: 100, ticks: [0, 25, 50, 75, 100], threshold: 76.5, thLabel: "76.5 Class II", unit: "" },
  DO: { label: "DO (mg/L)", min: 0, max: 8, ticks: [0, 2, 4, 6, 8], threshold: 5.0, thLabel: "5.0 mg/L", unit: "mg/L" },
  NH3N: { label: "NH₃-N (mg/L)", min: 0, max: 1.2, ticks: [0, 0.3, 0.6, 0.9, 1.2], threshold: 0.3, thLabel: "0.3 mg/L", unit: "mg/L" },
  COD: { label: "COD (mg/L)", min: 0, max: 60, ticks: [0, 15, 30, 45, 60], threshold: 25, thLabel: "25 mg/L", unit: "mg/L" },
  BOD: { label: "BOD (mg/L)", min: 0, max: 4, ticks: [0, 1, 2, 3, 4], threshold: 3.0, thLabel: "3.0 mg/L", unit: "mg/L" },
};

export function mockupParamSeries(station: MockupStation, param: MockupParam): (number | null)[] {
  if (param === "DO") return station.doSeries;
  return station.doSeries.map((v, i) => {
    if (v == null) return null;
    if (param === "BOD" && i === 2) return null; // Nov 2025 missing BOD gap
    if (param === "WQI") return Math.round((42 + v * 6.4) * 10) / 10;
    if (param === "NH3N") return Math.round(Math.max(0.08, 1.25 - v * 0.16) * 100) / 100;
    if (param === "COD") return Math.round(Math.max(12, 72 - v * 7.8));
    if (param === "BOD") return Math.round(Math.max(0.5, 4.6 - v * 0.56) * 10) / 10;
    return v;
  });
}

export const MOCKUP_GLOSSARY = [
  { term: "WQI", text: "Water Quality Index (0–100). Official DOE Malaysia composite score calculated from all 6 mandatory inputs: pH, DO, BOD, COD, TSS, and NH₃-N." },
  { term: "DO (mg/L)", text: "Dissolved Oxygen. Oxygen available for aquatic life. NWQS Class II requires ≥ 5.0 mg/L; lower values stress fish and ecosystems." },
  { term: "BOD (mg/L)", text: "Biochemical Oxygen Demand. Oxygen consumed by microbes breaking down organic matter over 5 days. Lower is cleaner." },
  { term: "COD (mg/L)", text: "Chemical Oxygen Demand. Total oxygen needed to oxidize organic & chemical pollutants in water." },
  { term: "TSS (mg/L)", text: "Total Suspended Solids. Silt, algae, and particles clouding the water column." },
  { term: "NH₃-N (mg/L)", text: "Ammoniacal Nitrogen. Indicator of sewage, fertilizer runoff, or lab effluent discharge." },
  { term: "NWQS Classes I–V", text: "Malaysia's National Water Quality Standards: Class I (very clean) → II (clean, recreational/supply) → III (moderate, requires treatment) → IV (irrigation only) → V (severely polluted)." },
  { term: "Embargo Tier", text: "Access control holding unpublished thesis/lab datasets back from public CSV/API exports until supervisor approval or paper release." },
];

export const MOCKUP_CITATION =
  "Chen, Z. (2026). Varsity Lake and UM Green Belt wetland water quality, September 2025–November 2026 (Version um-varsity-2026.11.1) [Data set]. waterpedia UM. https://doi.org/10.0000/waterpedia.um.varsity.2026.11";

export const MOCKUP_BIBTEX = `@dataset{chen2026waterpedia,
  author    = {Chen, Zhiming},
  title     = {Varsity Lake and UM Green Belt wetland water quality (Sept 2025--Nov 2026)},
  year      = {2026},
  version   = {um-varsity-2026.11.1},
  publisher = {waterpedia UM},
  doi       = {10.0000/waterpedia.um.varsity.2026.11}
}`;

export const MOCKUP_TEMPLATE_CSV =
  "date,station_id,method,ph,do_mg_l,bod_mg_l,cod_mg_l,tss_mg_l,nh3n_mg_l,replicate\n2026-11-03,GB-04,Surface grab,6.6,3.4,2.2,41,35,0.65,1\n";

export function mockupClassColor(cls: string) {
  return ({ I: "#1D4ED8", II: "#15803D", III: "#EE9B46", IV: "#C2410C", V: "#991B1B", NA: "transparent" } as Record<string, string>)[cls] || "#94A3B8";
}
