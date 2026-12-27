import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DATASET_VERSION, MODEL_VERSION, archiveRows, bibtex, citation, pythonSnippet, stationById } from "../data/mock";
import type { ArchiveRow } from "../data/types";
import { copyText, downloadText, formatDate } from "../lib/format";
import { useApp } from "../state";

type Filters = { qa: string; method: string; access: string; comp: string };
type SortKey = keyof Pick<
  ArchiveRow,
  "date" | "stationId" | "klass" | "wqi" | "ph" | "do" | "bod" | "cod" | "tss" | "nh3n"
>;

export function ArchivePage() {
  const { toast, uploadedRows } = useApp();
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<Filters>({ qa: "All", method: "All", access: "All", comp: "All" });
  const [query, setQuery] = useState(searchParams.get("station") ?? "");
  const [dateRange, setDateRange] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortAsc, setSortAsc] = useState(true);
  const [apiKeyShown, setApiKeyShown] = useState(false);

  const setFilter = (key: keyof Filters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const allRows = useMemo(() => [...archiveRows, ...uploadedRows], [uploadedRows]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRows.filter((r) => {
      if (filters.qa !== "All" && r.qa !== filters.qa) return false;
      if (filters.method !== "All" && r.reading !== filters.method) return false;
      if (filters.access !== "All" && r.visibility !== filters.access) return false;
      if (filters.comp === "90" && r.completeness < 90) return false;
      if (dateRange !== "all" && !r.date.startsWith(dateRange)) return false;
      const name = stationById(r.stationId)?.name ?? "";
      if (q && !r.stationId.toLowerCase().includes(q) && !name.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => {
      const av = String(a[sortKey] ?? "");
      const bv = String(b[sortKey] ?? "");
      const result = av > bv ? 1 : av < bv ? -1 : 0;
      return sortAsc ? result : -result;
    });
  }, [allRows, dateRange, filters, query, sortAsc, sortKey]);

  const sortArchive = (key: SortKey) => {
    if (sortKey === key) setSortAsc((current) => !current);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  // Live filter-synced Python snippet (falls back to the documented snippet when unfiltered)
  const liveSnippet = useMemo(() => {
    const isDefault =
      filters.qa === "All" &&
      filters.method === "All" &&
      filters.access === "All" &&
      filters.comp === "All" &&
      !query.trim() &&
      dateRange === "all";
    if (isDefault) return pythonSnippet;

    const params: Record<string, unknown> = { water_body: "varsity-lake" };
    if (filters.qa !== "All") params.qa = filters.qa.toLowerCase();
    if (filters.method !== "All") params.method = filters.method.toLowerCase();
    if (filters.access !== "All") params.access = filters.access.toLowerCase();
    if (filters.comp === "90") params.completeness_min = 90;
    if (query.trim()) params.station = query.trim().toUpperCase();
    if (dateRange !== "all") params.date_from = `${dateRange}-01`;
    params.parameters = "ph,do,bod,cod,tss,nh3n,wqi,nwqs_class";

    return `import requests
import pandas as pd

url = "https://waterpedia.um.edu.my/api/v1/samples"
params = ${JSON.stringify(params, null, 4)}
headers = {"Authorization": "Bearer $WATERPEDIA_KEY"}

res = requests.get(url, params=params, headers=headers)
df = pd.DataFrame(res.json()["records"])
print(df.head())`;
  }, [dateRange, filters, query]);

  const csvField = (value: string | number) => {
    const text = String(value);
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csvHeader = ["date", "station_id", "WQI", "NWQS_class", "pH", "DO_mg_L", "BOD_mg_L", "COD_mg_L", "NH3N_mg_L", "TSS_mg_L", "reading", "qa_qc", "visibility"];
  const rowsCsv = (exportRows: ArchiveRow[]) =>
    [csvHeader.join(","), ...exportRows.map((row) =>
      [row.date, row.stationId, row.wqi, row.klass, row.ph, row.do, row.bod ?? "", row.cod, row.nh3n, row.tss, row.reading, row.qa, row.visibility]
        .map(csvField)
        .join(","),
    )].join("\n");

  const exportArchive = (kind: "csv" | "excel" | "geojson" | "bundle") => {
    const pubOnly = rows.filter((r) => r.visibility === "Public");
    const excluded = rows.length - pubOnly.length;

    if (kind === "geojson") {
      const fc = {
        type: "FeatureCollection",
        features: pubOnly.map((r) => {
          const [lat, lng] = (stationById(r.stationId)?.coords ?? "0, 0").split(",").map((v) => Number(v.trim()));
          return { type: "Feature", geometry: { type: "Point", coordinates: [lng, lat] }, properties: { date: r.date, station_id: r.stationId, WQI: r.wqi, NWQS_class: r.klass, visibility: r.visibility } };
        }),
      };
      downloadText("waterpedia-archive.geojson", JSON.stringify(fc, null, 2), "application/geo+json");
    } else {
      const filename =
        kind === "bundle"
          ? "waterpedia-research-bundle.csv"
          : `waterpedia-archive-${kind === "excel" ? "excel" : "tidy"}.csv`;
      downloadText(filename, rowsCsv(pubOnly), "text/csv");
    }
    if (excluded > 0) {
      toast(`Exported ${pubOnly.length} public rows (${excluded} embargo/restricted row(s) excluded).`);
    } else {
      toast(`Exported ${pubOnly.length} rows`);
    }
  };

  const exportBundle = async () => {
    // Research bundle = tidy CSV of public rows (full bundle zip lives in git history)
    exportArchive("bundle");
  };

  const qaLabel = filters.qa === "All" ? "any QA" : filters.qa.toLowerCase();
  const accessLabel = filters.access === "All" ? "all access tiers" : filters.access.toLowerCase();
  const compLabel = filters.comp === "90" ? "90%+ completeness" : "all completeness";

  return (
    <section aria-label="Archive, Citations and API" className="archive-page">
      <div className="compare-header">
        <div>
          <div className="section-eyebrow">Archive &amp; Reproducibility</div>
          <h1 style={{ fontSize: "28px" }}>Archive, Citations &amp; API</h1>
          <p style={{ color: "var(--muted)", marginTop: "4px" }}>
            Querying {qaLabel} · {accessLabel} · {compLabel}. Python snippet below updates live to match active filters.
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
          <span className="scope-pill font-mono">Data {DATASET_VERSION}</span>
          <button className="pill-btn" onClick={() => exportArchive("csv")}>Tidy CSV</button>
          <button className="pill-btn" onClick={() => exportArchive("excel")}>Excel / .csv</button>
          <button className="pill-btn" onClick={() => exportArchive("geojson")}>GeoJSON</button>
          <button className="pill-btn primary" onClick={() => void exportBundle()}>Research bundle</button>
        </div>
      </div>

      {/* Balanced single-row filter card (F-10) */}
      <div className="card filter-bar">
        <div className="filter-group">
          <span className="filter-label">QA</span>
          {(
            [
              ["All", "Any"],
              ["Verified", "Verified"],
              ["Suspect", "Suspect"],
              ["Missing", "Missing"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className={`pill-btn${filters.qa === value ? " active" : ""}`}
              onClick={() => setFilter("qa", value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">Method</span>
          {(
            [
              ["All", "All"],
              ["Lab", "Lab"],
              ["Probe", "Probe"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className={`pill-btn${filters.method === value ? " active" : ""}`}
              onClick={() => setFilter("method", value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">Access</span>
          {(
            [
              ["All", "All"],
              ["Public", "Public"],
              ["Embargo", "Embargo"],
              ["Restricted", "Restricted"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className={`pill-btn${filters.access === value ? " active" : ""}`}
              onClick={() => setFilter("access", value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">Complete</span>
          {(
            [
              ["All", "All"],
              ["90", "90%+"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className={`pill-btn${filters.comp === value ? " active" : ""}`}
              onClick={() => setFilter("comp", value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="filter-group" style={{ marginLeft: "auto" }}>
          <input
            className="search-input"
            style={{ minWidth: "155px", padding: "6px 12px" }}
            type="search"
            placeholder="Station ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="form-select"
            style={{ width: "auto", borderRadius: "999px", padding: "6px 12px" }}
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="all">All dates</option>
            <option value="2025-11">Nov 2025</option>
            <option value="2026-06">Jun 2026</option>
            <option value="2026-09">Sept 2026</option>
            <option value="2026-10">Oct 2026</option>
            <option value="2026-11">Nov 2026</option>
          </select>
        </div>
      </div>

      <div className="archive-grid">
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", fontSize: "12.5px", color: "var(--muted)" }}>
            <span>Showing {rows.length} of {allRows.length} records</span>
            <span>Click any column header to sort · Embargo rows 🔒 excluded from public exports</span>
          </div>
          <div className="card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => sortArchive("date")}>Date ⇅</th>
                  <th onClick={() => sortArchive("stationId")}>Station ⇅</th>
                  <th onClick={() => sortArchive("klass")}>Class ⇅</th>
                  <th onClick={() => sortArchive("wqi")}>WQI ⇅</th>
                  <th onClick={() => sortArchive("ph")}>pH</th>
                  <th onClick={() => sortArchive("do")}>DO (mg/L) ⇅</th>
                  <th onClick={() => sortArchive("bod")}>BOD (mg/L) ⇅</th>
                  <th onClick={() => sortArchive("cod")}>COD (mg/L) ⇅</th>
                  <th onClick={() => sortArchive("tss")}>TSS (mg/L) ⇅</th>
                  <th onClick={() => sortArchive("nh3n")}>NH₃-N (mg/L) ⇅</th>
                  <th>Reading</th>
                  <th>QA</th>
                  <th>Access</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <ArchiveRow key={row.id} row={row} />
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && (
            <p className="empty" style={{ marginTop: "8px" }}>Nothing in the archive matches this filter.</p>
          )}
          <p style={{ fontSize: "11.5px", color: "var(--muted)", marginTop: "8px" }}>
            Note: WQI, DO, NH₃-N, COD, and BOD values come from the station time-series dataset ({DATASET_VERSION});
            pH and TSS reflect each station's latest lab record. Model version {MODEL_VERSION}.
          </p>
        </div>

        {/* Right Sidebar: Citation & Live Python/REST Card (F-02, F-03, F-15) */}
        <aside style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="card" style={{ padding: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
              <div className="section-eyebrow" style={{ margin: 0 }}>Citation</div>
              <span className="status-pill st-embargo" style={{ fontSize: "10px" }}>Placeholder DOI</span>
            </div>
            <h2 style={{ fontSize: "19px", marginBottom: "8px" }}>Data availability</h2>
            <p style={{ fontSize: "12.5px", color: "var(--muted)", lineHeight: 1.55, marginBottom: "12px" }}>
              {citation}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                className="pill-btn primary"
                onClick={() => void copyText(citation).then(() => toast("Citation copied to clipboard"))}
              >
                Copy citation
              </button>
              <button
                className="pill-btn"
                onClick={() => void copyText(bibtex).then(() => toast("BibTeX entry copied to clipboard"))}
              >
                Copy BibTeX
              </button>
            </div>
          </div>

          <div className="card" style={{ padding: "18px" }}>
            <div className="section-eyebrow">Python / REST</div>
            <h2 style={{ fontSize: "19px", marginBottom: "8px" }}>Pull the filtered set</h2>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px",
                marginBottom: "10px",
                padding: "7px 10px",
                borderRadius: "10px",
                background: "var(--card-elevated)",
                border: "1px solid var(--border)",
              }}
            >
              <span className="font-mono" style={{ fontSize: "12px" }}>
                {apiKeyShown ? "wpum_live_7f3a91c2k" : "wpum_live_•••••••2k"}
              </span>
              <button
                className="pill-btn"
                style={{ padding: "3px 10px", fontSize: "11px" }}
                onClick={() => setApiKeyShown((current) => !current)}
              >
                {apiKeyShown ? "Hide" : "Show"}
              </button>
            </div>
            {/* ALWAYS dark surface #090F0D, crisp #DCECE7 text (>15:1 contrast — F-02) */}
            <div className="code-box">{liveSnippet}</div>
            <button
              className="pill-btn primary"
              style={{ marginTop: "10px", width: "100%", justifyContent: "center" }}
              onClick={() => void copyText(liveSnippet).then(() => toast("Python snippet copied"))}
            >
              Copy code
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ArchiveRow({ row }: { row: ArchiveRow }) {
  const qaCls = row.qa === "Verified" ? "st-verified" : row.qa === "Suspect" ? "st-suspect" : "st-missing";
  const accCls = row.visibility === "Public" ? "st-public" : row.visibility === "Embargo" ? "st-embargo" : "st-restricted";
  const lock = row.visibility !== "Public" ? "🔒 " : "";
  const name = stationById(row.stationId)?.name ?? "";
  return (
    <tr>
      <td>{formatDate(row.date)}</td>
      <td>
        <strong>{row.stationId}</strong>
        <br />
        <span style={{ fontSize: "11px", color: "var(--muted)" }}>{name}</span>
      </td>
      <td>
        <span className={`class-badge class-${row.klass}`}>{row.klass}</span>
      </td>
      <td>{row.wqi.toFixed(1)}</td>
      <td>{row.ph.toFixed(1)}</td>
      <td>{row.do.toFixed(1)}</td>
      <td>{row.bod ?? "—"}</td>
      <td>{row.cod.toFixed(0)}</td>
      <td>{row.tss.toFixed(0)}</td>
      <td>{row.nh3n.toFixed(2)}</td>
      <td>{row.reading}</td>
      <td>
        <span className={`status-pill ${qaCls}`}>{row.qa}</span>
      </td>
      <td>
        <span
          className={`status-pill ${accCls}`}
          title={row.visibility !== "Public" ? "Excluded from public exports" : "Open for public export"}
        >
          {lock}{row.visibility}
        </span>
      </td>
    </tr>
  );
}
