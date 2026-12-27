import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { classDropped, stations } from "../data/mock";
import type { Station } from "../data/types";
import { formatDate } from "../lib/format";
import { useApp } from "../state";

type MapFilter = "all" | "II" | "III" | "dropped" | "gap";

type PanelStation = {
  id: string;
  name: string;
  body: string;
  coords: string;
  x: number;
  y: number;
  cls: string;
  status: "ok" | "dropped" | "gap";
  lastUpdated: string;
  wqi: number | null;
  doVal: number;
  doSat: string;
  doDelta: string;
  ph: number | null;
  nh3n: number;
  cod: number;
  bod: number | null;
  tss: number;
  color: string;
  alert: string | null;
  spark: (number | null)[];
};

const STATION_COLORS: Record<string, string> = {
  "GB-01": "#2DD4BF",
  "GB-02": "#3B82F6",
  "GB-03": "#EE9B46",
  "GB-04": "#EF4444",
  "VL-01": "#A78BFA",
  "VL-02": "#94A3B8",
  "VL-03": "#10B981",
  "VL-04": "#EC4899",
  "VL-05": "#06B6D4",
};

function toPanelStation(s: Station): PanelStation {
  const status = s.qaqc === "gap" ? "gap" : classDropped(s) ? "dropped" : "ok";
  const latest = s.series.at(-1);
  const previous = s.series.at(-2);
  const doDelta =
    latest && previous && previous.do !== 0
      ? `${latest.do > previous.do ? "▲" : latest.do < previous.do ? "▼" : "—"} ${Math.abs(((latest.do - previous.do) / previous.do) * 100).toFixed(0)}% vs last sample`
      : "— unchanged";
  const alert =
    status === "gap"
      ? s.dragging
      : classDropped(s)
        ? `Class ${s.previousClass} dropped to ${s.klass} · ${s.dragging}`
        : null;
  return {
    id: s.id,
    name: s.name,
    body: s.waterBody,
    coords: s.coords,
    x: s.x * 8.6,
    y: s.y * 5,
    cls: s.klass,
    status,
    lastUpdated: formatDate(s.lastSample),
    wqi: s.wqi,
    doVal: s.params.do,
    doSat: s.qaqc === "gap" ? "No recent" : `${Math.round((s.params.do / 8.2) * 100)}% sat.`,
    doDelta,
    ph: s.params.ph,
    nh3n: s.params.nh3n,
    cod: s.params.cod,
    bod: s.params.bod,
    tss: s.params.tss,
    color: STATION_COLORS[s.id] ?? "#94A3B8",
    alert,
    spark: s.series.slice(-6).map((p) => p.wqi),
  };
}

const PANEL_STATIONS: PanelStation[] = stations.map(toPanelStation);

export function MapPage() {
  const { toast } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MapFilter>("all");
  const [selectedId, setSelectedId] = useState("GB-04");
  const [zoom, setZoom] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PANEL_STATIONS.filter((s) => {
      const matchQ = !q || s.id.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
      const matchF =
        filter === "all" ||
        (filter === "II" && s.cls === "II") ||
        (filter === "III" && s.cls === "III") ||
        (filter === "dropped" && s.status === "dropped") ||
        (filter === "gap" && s.status === "gap");
      return matchQ && matchF;
    });
  }, [query, filter]);

  const selected = PANEL_STATIONS.find((s) => s.id === selectedId) ?? PANEL_STATIONS[3];

  return (
    <section className="map-layout" aria-label="Map and Station Explorer">
      {/* Left Station Detail Card */}
      <aside className="card station-panel">
        <div className="station-panel-scroll">
          <StationDetail
            station={selected}
            onCompare={() => navigate("/compare")}
            onArchive={(id) => navigate(`/archive?station=${id}`)}
            onHelp={() => toast("Open the Glossary from the header for plain-language definitions")}
          />
        </div>
      </aside>

      {/* Right Interactive Schematic Map */}
      <div className="card map-stage">
        <div className="map-toolbar">
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
            <input
              className="search-input"
              type="search"
              placeholder="Search stations (e.g. GB-04)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
              {(
                [
                  ["all", "All"],
                  ["II", "Class II"],
                  ["III", "Class III"],
                  ["dropped", "Class dropped"],
                  ["gap", "Missing gap"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  className={`pill-btn${filter === value ? " active" : ""}`}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <span style={{ fontSize: "12.5px", color: "var(--muted)", fontWeight: 600 }}>
            Showing {filtered.length} of {PANEL_STATIONS.length} stations
          </span>
        </div>

        <div className="map-canvas-wrap">
          <div className="map-zoom-controls">
            <button className="zoom-btn" onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))} title="Zoom in">+</button>
            <button className="zoom-btn" onClick={() => setZoom((z) => Math.max(0.8, z - 0.15))} title="Zoom out">−</button>
            <button className="zoom-btn" onClick={() => setZoom(1)} title="Reset zoom" style={{ fontSize: "12px" }}>↺</button>
          </div>
          <CampusSvgMap stations={filtered} selectedId={selectedId} onSelect={setSelectedId} zoom={zoom} />
        </div>

        <div className="map-footer-bar">
          <div className="legend-pill" aria-label="NWQS Class Legend">
            <span className="legend-item"><span className="dot" style={{ background: "#1D4ED8" }} />Class I</span>
            <span className="legend-item"><span className="dot" style={{ background: "#15803D" }} />Class II</span>
            <span className="legend-item"><span className="dot" style={{ background: "#EE9B46" }} />Class III</span>
            <span className="legend-item"><span className="dot" style={{ background: "#C2410C" }} />Class IV</span>
            <span className="legend-item"><span className="dot" style={{ background: "#991B1B" }} />Class V</span>
            <span className="legend-item"><span className="dot" style={{ background: "transparent", border: "2px solid var(--muted)" }} />No recent sample</span>
            <span className="legend-item"><span className="dot" style={{ background: "#DC2626", boxShadow: "0 0 0 2px rgba(220,38,38,0.4)" }} />Class dropped</span>
          </div>
          <span style={{ fontSize: "11.5px", color: "var(--muted)" }}>
            Schematic SVG preview · Production uses Leaflet + Esri satellite tiles
          </span>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Schematic SVG campus map
   ============================================================ */
function CampusSvgMap({
  stations: panelStations,
  selectedId,
  onSelect,
  zoom,
}: {
  stations: PanelStation[];
  selectedId: string;
  onSelect: (id: string) => void;
  zoom: number;
}) {
  return (
    <svg
      className="map-svg"
      style={{ transform: `scale(${zoom})` }}
      viewBox="0 0 860 500"
      role="img"
      aria-label="Schematic map of UM Green Belt Wetland and Varsity Lake"
    >
      <defs>
        <marker id="flowArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L0,6 L7,3 z" fill="var(--accent)" opacity="0.85" />
        </marker>
      </defs>
      <rect width="860" height="500" fill="var(--map-bg)" />
      <g stroke="var(--map-grid)" strokeWidth="1">
        <line x1="0" y1="100" x2="860" y2="100" />
        <line x1="0" y1="200" x2="860" y2="200" />
        <line x1="0" y1="300" x2="860" y2="300" />
        <line x1="0" y1="400" x2="860" y2="400" />
        <line x1="172" y1="0" x2="172" y2="500" />
        <line x1="344" y1="0" x2="344" y2="500" />
        <line x1="516" y1="0" x2="516" y2="500" />
        <line x1="688" y1="0" x2="688" y2="500" />
      </g>

      {/* Campus greenland & wetland zone */}
      <path
        d="M40,145 Q130,90 290,115 Q380,140 420,220 Q400,320 260,340 Q95,335 45,250 Z"
        fill="var(--map-wetland)"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />
      <text x="65" y="128" fill="var(--muted)" fontSize="11.5" fontWeight="700" letterSpacing="0.06em">
        UM GREEN BELT WETLAND
      </text>

      {/* Connecting wetland channel */}
      <path d="M365,248 Q425,248 470,255" fill="none" stroke="var(--map-water-stroke)" strokeWidth="14" strokeLinecap="round" />

      {/* Varsity Lake body */}
      <path
        d="M455,215 Q490,130 620,118 Q745,120 795,210 Q815,310 735,365 Q615,395 495,355 Q440,305 455,215 Z"
        fill="var(--map-water)"
        stroke="var(--map-water-stroke)"
        strokeWidth="2.5"
      />
      <text x="580" y="106" fill="var(--muted)" fontSize="11.5" fontWeight="700" letterSpacing="0.06em">
        VARSITY LAKE
      </text>

      {/* Landmarks: Labs & Lab discharge */}
      <g transform="translate(650, 54)">
        <rect width="74" height="24" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="1" />
        <text x="37" y="16" textAnchor="middle" fill="#F1F5F9" fontSize="11.5" fontWeight="700">Labs</text>
      </g>
      <path d="M687,78 L698,175" stroke="#DC2626" strokeWidth="2" strokeDasharray="4 3" />
      <g transform="translate(640, 148)">
        <rect width="108" height="23" rx="6" fill="#7F1D1D" stroke="#FCA5A5" strokeWidth="1" />
        <text x="54" y="15.5" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">Lab discharge</text>
      </g>

      {/* Flow path dashed arrows */}
      <g fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="5 5" opacity="0.85">
        <path d="M108,218 L188,195" markerEnd="url(#flowArrow)" />
        <path d="M208,195 L278,242" markerEnd="url(#flowArrow)" />
        <path d="M298,250 L368,248" markerEnd="url(#flowArrow)" />
        <path d="M394,248 L475,256" markerEnd="url(#flowArrow)" />
        <path d="M498,248 L565,190" markerEnd="url(#flowArrow)" />
        <path d="M585,186 L628,250" markerEnd="url(#flowArrow)" />
        <path d="M622,272 L572,322" markerEnd="url(#flowArrow)" />
        <path d="M652,254 L718,225" markerEnd="url(#flowArrow)" />
      </g>

      {/* Station markers */}
      <g>
        {panelStations.map((s) => (
          <g
            key={s.id}
            className="station-marker"
            transform={`translate(${s.x}, ${s.y})`}
            onClick={() => onSelect(s.id)}
          >
            {s.status === "dropped" && (
              <circle r="13" fill="none" stroke="#DC2626" strokeWidth="2.5" className="pulse-ring" />
            )}
            {s.id === selectedId && (
              <circle r="17" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" />
            )}
            <circle
              r="10"
              className="marker-core"
              fill={s.status === "gap" ? "var(--map-bg)" : classFillColor(s.cls)}
              stroke={s.status === "gap" ? "var(--muted)" : "#FFFFFF"}
              strokeWidth={s.id === selectedId ? "3" : "2"}
              {...(s.status === "gap" ? { strokeDasharray: "3 2" } : {})}
            />
            <text
              y="26"
              textAnchor="middle"
              fill="var(--text)"
              fontSize="11"
              fontWeight={s.id === selectedId ? "700" : "600"}
            >
              {s.id}
            </text>
          </g>
        ))}
      </g>

      {/* Scale bar */}
      <g transform="translate(26, 456)">
        <line x1="0" y1="0" x2="100" y2="0" stroke="var(--muted)" strokeWidth="2" />
        <line x1="0" y1="-5" x2="0" y2="5" stroke="var(--muted)" strokeWidth="2" />
        <line x1="100" y1="-5" x2="100" y2="5" stroke="var(--muted)" strokeWidth="2" />
        <text x="50" y="-8" textAnchor="middle" fill="var(--muted)" fontSize="10.5" fontWeight="600">200 m</text>
      </g>
    </svg>
  );
}

function classFillColor(cls: string) {
  return ({ I: "#1D4ED8", II: "#15803D", III: "#EE9B46", IV: "#C2410C", V: "#991B1B" } as Record<string, string>)[cls] || "#94A3B8";
}

/* ============================================================
   Station detail panel
   ============================================================ */
function StationDetail({
  station,
  onCompare,
  onArchive,
  onHelp,
}: {
  station: PanelStation;
  onCompare: () => void;
  onArchive: (id: string) => void;
  onHelp: () => void;
}) {
  // 6-month WQI sparkline
  const sparkPoints = station.spark
    .map((v, i) => (v == null ? null : { x: 12 + i * 52, y: 46 - ((v - 50) / 40) * 38, v }))
    .filter((p): p is { x: number; y: number; v: number } => p !== null);
  const poly = sparkPoints.map((p) => `${p.x},${p.y}`).join(" ");

  const alertHtml =
    station.status === "dropped" ? (
      <div className="alert-box">
        <span>⚠️</span>
        <div style={{ fontSize: "12.5px" }}>
          <strong>{station.alert}</strong>
          <br />
          <span style={{ color: "var(--muted)" }}>Last sample {station.lastUpdated}</span>
        </div>
      </div>
    ) : station.status === "gap" ? (
      <div className="alert-box danger">
        <span>📡</span>
        <div style={{ fontSize: "12.5px" }}>
          <strong>{station.alert}</strong>
          <br />
          <span style={{ color: "var(--muted)" }}>Last valid reading: {station.lastUpdated}</span>
        </div>
      </div>
    ) : (
      <div className="alert-box ok">
        <span>✓</span>
        <div style={{ fontSize: "12.5px" }}>
          <strong>Status stable (Class {station.cls})</strong>
          <br />
          <span style={{ color: "var(--muted)" }}>Last sample {station.lastUpdated}</span>
        </div>
      </div>
    );

  return (
    <>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <span className={`class-badge class-${station.cls}`}>{`Class ${station.cls}`}</span>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>{station.id}</span>
          </div>
          <h2 style={{ fontSize: "23px", lineHeight: 1.15 }}>{station.name}</h2>
          <p style={{ fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>
            {station.body} · <span className="font-mono">{station.coords}</span>
          </p>
        </div>
        <span className="sat-badge" title="Dissolved oxygen saturation percentage">DO {station.doSat}</span>
      </div>

      {alertHtml}

      {/* WQI Score + 6-Month Sparkline (F-12) */}
      <div className="kpi-tile" style={{ padding: "12px 14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "6px" }}>
          <span className="kpi-label">
            WQI Score
            <button className="help-tip" onClick={onHelp} title="Explain WQI">?</button>
          </span>
          <span style={{ fontSize: "11px", color: "var(--muted)" }}>6-month trend</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <span style={{ fontSize: "28px", fontWeight: 700, lineHeight: 1 }}>
            {station.wqi != null ? station.wqi.toFixed(1) : "—"}
          </span>
          <svg viewBox="0 0 280 54" style={{ width: "180px", height: "44px", overflow: "visible" }}>
            <polyline
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={poly}
            />
            {sparkPoints.map((p) => (
              <circle key={p.x} cx={p.x} cy={p.y} r="3" fill="var(--accent)" />
            ))}
          </svg>
        </div>
      </div>

      {/* 6 DOE WQI Parameters KPI Grid */}
      <div className="kpi-grid">
        <div className="kpi-tile">
          <div className="kpi-label">
            DO level <button className="help-tip" onClick={onHelp}>?</button>
          </div>
          <div className="kpi-value">
            {station.doVal.toFixed(1)} <span className="kpi-unit">mg/L</span>
          </div>
          <div className="kpi-delta" style={{ color: station.doDelta.includes("▼") ? "var(--amber)" : "var(--muted)" }}>
            {station.doDelta}
          </div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">
            pH level <button className="help-tip" onClick={onHelp}>?</button>
          </div>
          <div className="kpi-value">{station.ph != null ? station.ph.toFixed(1) : "—"}</div>
          <div className="kpi-delta" style={{ color: "var(--accent)" }}>
            {station.ph != null && station.ph >= 6.5 && station.ph <= 8.5 ? "Neutral" : "Watch"}
          </div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">
            NH₃-N <button className="help-tip" onClick={onHelp}>?</button>
          </div>
          <div className="kpi-value">
            {station.nh3n.toFixed(2)} <span className="kpi-unit">mg/L</span>
          </div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">
            COD <button className="help-tip" onClick={onHelp}>?</button>
          </div>
          <div className="kpi-value">
            {station.cod} <span className="kpi-unit">mg/L</span>
          </div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">
            BOD <button className="help-tip" onClick={onHelp}>?</button>
          </div>
          <div className="kpi-value">
            {station.bod != null ? station.bod.toFixed(1) : "—"} <span className="kpi-unit">mg/L</span>
          </div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">
            TSS <button className="help-tip" onClick={onHelp}>?</button>
          </div>
          <div className="kpi-value">
            {station.tss} <span className="kpi-unit">mg/L</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <button className="pill-btn primary" style={{ flex: "1", justifyContent: "center" }} onClick={onCompare}>
          Compare flow path →
        </button>
        <button className="pill-btn" style={{ flex: "1", justifyContent: "center" }} onClick={() => onArchive(station.id)}>
          View records →
        </button>
      </div>
    </>
  );
}
