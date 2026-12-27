import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { stations, uploadPreview } from "../data/mock";
import type { UploadRow, WaterBody } from "../data/types";
import { MOCKUP_TEMPLATE_CSV } from "../data/mockup";
import { downloadText, formatDate } from "../lib/format";
import { useApp } from "../state";

const formats = ["Field probe (.csv)", "Lab sheet (.csv)", "Excel log (.xlsx)"];
const methods = ["Surface grab", "Field probe", "Lab assay"];
const tiers = ["Public", "Embargo", "Restricted"];

type QcRow = {
  row: string;
  station: string;
  check: string;
  status: "PASS" | "WQI BLOCKED" | "SUSPECT" | "MERGE";
};

const statusPillClass: Record<QcRow["status"], string> = {
  PASS: "st-pass",
  "WQI BLOCKED": "st-blocked",
  SUSPECT: "st-suspect",
  MERGE: "st-embargo",
};

function toQcRow(row: UploadRow): QcRow {
  const status: QcRow["status"] =
    row.flag === "Merge" ? "MERGE" : row.flag === "Missing" ? "WQI BLOCKED" : row.flag === "Suspect" ? "SUSPECT" : "PASS";
  const check = row.flag === "Merge"
    ? "Triplicate merged (n=3 avg)"
    : row.flag === "Missing"
      ? "Missing BOD (mg/L) — WQI calculation blocked"
      : row.flag === "Suspect"
        ? "Out-of-range values flagged for review"
        : "All 6 DOE WQI inputs valid";
  return { row: `#${row.id.replace("r", "0")}`, station: row.stationId, check, status };
}

export function UploadPage() {
  const { toast } = useApp();
  const navigate = useNavigate();
  const [format, setFormat] = useState(formats[0]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<UploadRow[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [body, setBody] = useState<WaterBody>("UM Green Belt wetland");
  const [stationId, setStationId] = useState("GB-04");
  const [method, setMethod] = useState(methods[0]);
  const [tier, setTier] = useState(tiers[0]);
  const [labGovOpen, setLabGovOpen] = useState(false);
  const [labMethod, setLabMethod] = useState("");
  const [calibrationDate, setCalibrationDate] = useState("");
  const [replicates, setReplicates] = useState("");
  const [rainfall, setRainfall] = useState("");

  const loaded = rows.length > 0;
  const station = stations.find((s) => s.id === stationId);

  const valid = rows.filter((row) => row.flag === "Verified").length;
  const blocked = rows.filter((row) => row.flag === "Missing").length;
  const merges = rows.filter((row) => row.flag === "Merge").length;

  const sampleDate = useMemo(() => {
    const dates = rows.map((row) => row.date).filter(Boolean).sort();
    if (!dates.length) return null;
    const first = dates[0];
    const last = dates[dates.length - 1];
    return first === last ? formatDate(first) : `${formatDate(first)} – ${formatDate(last)}`;
  }, [rows]);

  const loadSampleLog = (name?: string) => {
    setFileName(name || "varsity-lake-field-log-nov-2026.xlsx");
    setRows(uploadPreview);
    const first = stations.find((item) => item.id === uploadPreview[0]?.stationId);
    if (first) {
      setBody(first.waterBody);
      setStationId(first.id);
    }
    toast(`Sample field log validated (${valid || uploadPreview.filter((r) => r.flag === "Verified").length} valid, ${uploadPreview.filter((r) => r.flag === "Missing").length} blocked, ${uploadPreview.filter((r) => r.flag === "Merge").length} merged)`);
  };

  const resetForm = () => {
    setRows([]);
    setFileName(null);
    toast("Upload form reset");
  };

  const submitBatch = () => {
    toast("Batch submitted for Preliminary QA review.");
  };

  const downloadTemplate = () => {
    downloadText("waterpedia-um-sample-template.csv", MOCKUP_TEMPLATE_CSV, "text/csv");
    toast("Downloaded waterpedia-um-sample-template.csv");
  };

  const stationOptions = stations.filter((s) => s.waterBody === body);

  return (
    <section aria-label="Upload and QA">
      <div className="card upload-banner">
        <div>
          <div className="section-eyebrow">Campus Water-Quality Ingest</div>
          <h1 style={{ fontSize: "28px" }}>Upload &amp; QA</h1>
          <p style={{ color: "var(--muted)", marginTop: "4px" }}>
            Validate field and lab batches for Varsity Lake and the Green Belt wetland. Official DOE WQI requires all 6
            inputs (pH, DO, BOD, COD, TSS, NH₃-N).
          </p>
        </div>
        <button className="pill-btn primary" onClick={downloadTemplate}>↓ Download template (.csv)</button>
      </div>

      <div className="upload-grid">
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="card" style={{ padding: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <h2 style={{ fontSize: "18px" }}>1. Data stream</h2>
              <span
                className="pill-btn"
                style={{ fontSize: "11px", padding: "3px 10px", pointerEvents: "none", color: "var(--accent)", borderColor: "var(--border-strong)" }}
              >
                Automated QC
              </span>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
              {formats.map((f) => (
                <button
                  key={f}
                  className={`pill-btn${format === f ? " active" : ""}`}
                  onClick={() => {
                    setFormat(f);
                    toast(`Selected format: ${f}`);
                  }}
                >
                  {f}
                </button>
              ))}
            </div>

            <div
              className={`dropzone${dragOver ? " dragover" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                loadSampleLog(e.dataTransfer.files[0]?.name);
              }}
            >
              <div style={{ fontSize: "28px", marginBottom: "6px" }}>📤</div>
              <strong style={{ display: "block", fontSize: "14.5px" }}>
                {loaded ? `Loaded: ${fileName}` : "No file loaded yet"}
              </strong>
              <p style={{ color: "var(--muted)", fontSize: "12.5px", margin: "4px 0 14px" }}>
                {loaded
                  ? `${rows.length} rows parsed · triplicates merged before WQI · automated QA checks complete.`
                  : "Drop a file here, browse from your device, or load the sample campus log to preview validation."}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px" }}>
                <label className="pill-btn" style={{ cursor: "pointer" }}>
                  Browse file
                  <input
                    type="file"
                    accept=".csv,.xlsx"
                    style={{ display: "none" }}
                    onChange={(e) => e.target.files?.[0] && loadSampleLog(e.target.files[0].name)}
                  />
                </label>
                <button className="pill-btn primary" onClick={() => loadSampleLog()}>
                  Load sample field log (Demo)
                </button>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: "18px" }}>
            <h2 style={{ fontSize: "18px", marginBottom: "12px" }}>2. Auto-validation summary</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px", marginBottom: "14px" }}>
              <div className="kpi-tile">
                <div className="kpi-label">VALID ROWS</div>
                <div className="kpi-value">{loaded ? valid : "—"}</div>
              </div>
              <div className="kpi-tile">
                <div className="kpi-label">WQI BLOCKED</div>
                <div className="kpi-value">{loaded ? blocked : "—"}</div>
              </div>
              <div className="kpi-tile">
                <div className="kpi-label">TRIPLICATES MERGED</div>
                <div className="kpi-value">{loaded ? merges : "—"}</div>
              </div>
            </div>

            {loaded ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Station</th>
                    <th>Issue / Check</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(toQcRow).map((row) => (
                    <tr key={row.row}>
                      <td>{row.row}</td>
                      <td>{row.station}</td>
                      <td>{row.check}</td>
                      <td>
                        <span className={`status-pill ${statusPillClass[row.status]}`}>{row.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: "var(--muted)", fontSize: "12.5px" }}>
                Awaiting file upload. Row-level PASS, WQI BLOCKED, and SUSPECT checks will appear here once a batch is
                loaded.
              </p>
            )}
          </div>
        </div>

        {/* Right column: Metadata */}
        <div className="card" style={{ padding: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
            <h2 style={{ fontSize: "18px" }}>3. Station &amp; sample metadata</h2>
            <button className="pill-btn" style={{ padding: "4px 10px", fontSize: "11.5px" }} onClick={resetForm}>
              ↺ Reset
            </button>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="metaWaterBody">Water body</label>
            <select
              id="metaWaterBody"
              className="form-select"
              value={body}
              onChange={(e) => {
                const next = e.target.value as WaterBody;
                setBody(next);
                const first = stations.find((item) => item.waterBody === next);
                if (first) setStationId(first.id);
              }}
            >
              <option value="UM Green Belt wetland">UM Green Belt wetland</option>
              <option value="Varsity Lake">Varsity Lake</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="metaStation">Sampling station</label>
            <select
              id="metaStation"
              className="form-select"
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
            >
              {stationOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} · {s.name}
                </option>
              ))}
            </select>
            <span className="font-mono" style={{ fontSize: "11.5px", color: "var(--muted)" }}>
              {station?.coords}
            </span>
          </div>

          <div className="form-field">
            <span className="form-label">Sampling method</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {methods.map((m) => (
                <button
                  key={m}
                  className={`pill-btn${method === m ? " active" : ""}`}
                  onClick={() => setMethod(m)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="metaSampleDate">Sample date</label>
            <input
              id="metaSampleDate"
              className="form-input"
              type="text"
              value={loaded ? sampleDate ?? "" : "Load a file to auto-fill date"}
              disabled={!loaded}
              readOnly={loaded}
            />
          </div>

          <div className="form-field">
            <span className="form-label">QA review status</span>
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                border: "1px solid var(--border-strong)",
                background: "var(--accent-soft)",
                fontSize: "12.5px",
              }}
            >
              <strong>Preliminary</strong> — reviewer sign-off required before public export.
            </div>
          </div>

          {/* Expandable Lab & Governance Metadata (F-13) */}
          <div style={{ marginBottom: "16px" }}>
            <button className="accordion-header" type="button" onClick={() => setLabGovOpen((open) => !open)}>
              <span>Lab &amp; Governance Metadata (Optional)</span>
              <span>{labGovOpen ? "▴" : "▾"}</span>
            </button>
            {labGovOpen && (
              <div className="accordion-body open">
                <div className="form-field">
                  <label className="form-label">Lab method</label>
                  <input
                    className="form-input"
                    placeholder="e.g. 5-day BOD, closed reflux COD, Nessler NH₃-N"
                    value={labMethod}
                    onChange={(e) => setLabMethod(e.target.value)}
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <div className="form-field">
                    <label className="form-label">Calibration date</label>
                    <input
                      className="form-input"
                      type="date"
                      value={calibrationDate}
                      onChange={(e) => setCalibrationDate(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Replicates / LOD</label>
                    <input
                      className="form-input"
                      placeholder="n=3 · 0.05 mg/L"
                      value={replicates}
                      onChange={(e) => setReplicates(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label className="form-label">24–48 hr rainfall (mm)</label>
                  <input
                    className="form-input"
                    type="number"
                    placeholder="e.g. 14.5"
                    value={rainfall}
                    onChange={(e) => setRainfall(e.target.value)}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <span className="form-label">Access tier</span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {tiers.map((t) => (
                      <button
                        key={t}
                        className={`pill-btn${tier === t ? " active" : ""}`}
                        onClick={() => setTier(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            className="pill-btn primary"
            style={{ width: "100%", justifyContent: "center", padding: "11px" }}
            disabled={!loaded}
            onClick={submitBatch}
          >
            Validate &amp; Submit Batch →
          </button>
          {loaded && (
            <div style={{ marginTop: "10px", textAlign: "center" }}>
              <button className="pill-btn" onClick={() => navigate("/archive")}>
                View records in Archive &amp; API →
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
