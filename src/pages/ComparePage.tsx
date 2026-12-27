import { useMemo, useState } from "react";
import { FLOW_PATH, stationColor, stations } from "../data/mock";
import type { Station } from "../data/types";
import { downloadText, formatMonth } from "../lib/format";
import { useApp } from "../state";

type Metric = "wqi" | "do" | "nh3" | "cod" | "bod";

const metricMeta: Record<
  Metric,
  { label: string; min: number; max: number; ticks: number[]; threshold: number; thLabel: string; unit: string }
> = {
  wqi: {
    label: "WQI",
    min: 30, max: 100, ticks: [30, 50, 70, 90, 100],
    threshold: 76.5, thLabel: "76.5 Class II", unit: "",
  },
  do: {
    label: "DO (mg/L)",
    min: 0, max: 10, ticks: [0, 2.5, 5, 7.5, 10],
    threshold: 5.0, thLabel: "5.0 mg/L", unit: "mg/L",
  },
  nh3: {
    label: "NH₃-N (mg/L)",
    min: 0, max: 2, ticks: [0, 0.5, 1, 1.5, 2],
    threshold: 0.3, thLabel: "0.3 mg/L", unit: "mg/L",
  },
  cod: {
    label: "COD (mg/L)",
    min: 0, max: 90, ticks: [0, 22.5, 45, 67.5, 90],
    threshold: 25, thLabel: "25 mg/L", unit: "mg/L",
  },
  bod: {
    label: "BOD (mg/L)",
    min: 0, max: 10, ticks: [0, 2.5, 5, 7.5, 10],
    threshold: 3.0, thLabel: "3.0 mg/L", unit: "mg/L",
  },
};

function metricValue(station: Station, metric: Metric, index: number): number | null {
  const point = station.series[index];
  if (!point) return null;
  if (metric === "wqi") return point.wqi;
  if (metric === "do") return point.do;
  if (metric === "nh3") return point.nh3;
  if (metric === "bod") return point.bod;
  return point.cod;
}

const mean = (values: number[]) => (values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0);

export function ComparePage() {
  const { toast } = useApp();
  const [active, setActive] = useState<string[]>(FLOW_PATH);
  const [metric, setMetric] = useState<Metric>("do");

  const activeStations = useMemo(
    () => stations.filter((s) => active.includes(s.id)),
    [active],
  );

  // Shared timeline from the longest series
  const labels = useMemo(() => {
    const longest = activeStations.reduce(
      (best, station) => (station.series.length > best.length ? station.series : best),
      activeStations[0]?.series ?? [],
    );
    return longest.map((point) => formatMonth(point.date));
  }, [activeStations]);

  const toggleStation = (id: string) => {
    if (active.includes(id)) {
      if (active.length === 1) {
        toast("Keep at least one station active.");
        return;
      }
      setActive((current) => current.filter((x) => x !== id));
    } else {
      setActive((current) => [...current, id]);
    }
  };

  const loadFlowPath = () => {
    setActive(FLOW_PATH);
    toast("Loaded flow path (GB-01 → VL-04)");
  };

  const downloadChartSVG = () => {
    const svg = document.querySelector("#compareChartSvg");
    if (svg) {
      downloadText(`waterpedia-compare-${metric}.svg`, svg.outerHTML, "image/svg+xml");
      toast(`Downloaded waterpedia-compare-${metric}.svg`);
    }
  };

  const downloadComparisonCSV = () => {
    const rows: string[][] = [["Station", "Month", "Parameter", "Value"]];
    activeStations.forEach((s) => {
      labels.forEach((label, i) => {
        const v = metricValue(s, metric, i);
        rows.push([s.id, label, metric, v == null ? "" : String(v)]);
      });
    });
    downloadText(
      `waterpedia-compare-${metric}.csv`,
      rows.map((r) => r.join(",")).join("\n"),
      "text/csv",
    );
    toast(`Downloaded waterpedia-compare-${metric}.csv`);
  };

  return (
    <section aria-label="Compare Stations">
      <div className="compare-header">
        <div>
          <div className="section-eyebrow">Flow Path &amp; Multi-Station Analysis</div>
          <h1 style={{ fontSize: "28px" }}>Compare stations</h1>
          <p style={{ color: "var(--muted)", marginTop: "4px" }}>
            Follow water from the UM Green Belt wetland into Varsity Lake on one shared timeline (Sept 2025 – Nov 2026).
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
          <button className="pill-btn primary" onClick={loadFlowPath}>
            Load flow path
          </button>
          <button
            className="pill-btn dashed"
            onClick={() => toast("Auto PDF Brief is scoped under Future Enhancements (Week 12 report).")}
          >
            Auto PDF Brief (Future Scope)
          </button>
        </div>
      </div>

      {/* Station toggle pills */}
      <div className="chip-row">
        {stations.map((s) => (
          <button
            key={s.id}
            className={`station-pill${active.includes(s.id) ? " active" : ""}`}
            onClick={() => toggleStation(s.id)}
          >
            <span className="dot" style={{ background: stationColor[s.id], opacity: active.includes(s.id) ? 1 : 0.35 }} />
            <strong style={{ color: "var(--text)" }}>{s.id}</strong> {s.name}
          </button>
        ))}
      </div>

      {/* Parameter switcher & Chart card */}
      <div className="card chart-card">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            marginBottom: "14px",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {(Object.keys(metricMeta) as Metric[]).map((key) => (
              <button
                key={key}
                className={`pill-btn${metric === key ? " active" : ""}`}
                onClick={() => setMetric(key)}
              >
                {metricMeta[key].label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "12px", color: "var(--muted)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <span
                style={{
                  width: "14px",
                  height: "10px",
                  borderRadius: "3px",
                  background: "var(--monsoon-band)",
                  border: "1px solid var(--border-strong)",
                  display: "inline-block",
                }}
              />
              NE Monsoon (Nov–Mar)
            </span>
            <span>Sept 2025 – Nov 2026</span>
          </div>
        </div>

        {/* Contextual Nov 2025 BOD banner (shown ONLY for WQI or BOD — F-11) */}
        {(metric === "wqi" || metric === "bod") && (
          <div className="alert-box" style={{ marginBottom: "14px" }}>
            <span style={{ fontSize: "16px" }}>⚠️</span>
            <div style={{ fontSize: "12.5px" }}>
              <strong>Missing BOD Reading (Nov 2025):</strong> November 2025 is retained in the WQI timeline, but BOD
              was not measured in the lab that month. Exclude Nov 2025 from BOD trend comparisons and model training.
            </div>
          </div>
        )}

        <div className="chart-wrap">
          <CompareChartSvg
            metric={metric}
            stations={activeStations}
            labels={labels}
          />
        </div>

        <div className="legend-grid">
          {stations.map((s) => (
            <button
              key={s.id}
              className={`legend-toggle${active.includes(s.id) ? "" : " off"}`}
              onClick={() => toggleStation(s.id)}
            >
              <span className="dot" style={{ background: stationColor[s.id] }} />
              <span>
                <strong>{s.id}</strong> {s.name}
              </span>
            </button>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
            marginTop: "16px",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <button className="pill-btn" onClick={downloadChartSVG}>↓ Download chart SVG</button>
            <button className="pill-btn" onClick={downloadComparisonCSV}>↓ Download comparison CSV</button>
          </div>
          <span style={{ fontSize: "11.5px", color: "var(--muted)" }}>
            Linear equal-interval Y-axis · Threshold pill placed clear of curves
          </span>
        </div>
      </div>

      {/* Seasonal summary table */}
      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Station</th>
              <th>Class</th>
              <th>Mean</th>
              <th>Median</th>
              <th>Min</th>
              <th>Max</th>
              <th>Monsoon (Nov–Mar)</th>
              <th>Dry (Apr–Oct)</th>
              <th>Completeness</th>
            </tr>
          </thead>
          <tbody>
            {activeStations.map((s) => {
              const values = s.series
                .map((p) =>
                  metric === "wqi" ? p.wqi : metric === "do" ? p.do : metric === "nh3" ? p.nh3 : metric === "bod" ? p.bod : p.cod,
                )
                .filter((v): v is number => v != null);
              const sorted = [...values].sort((a, b) => a - b);
              const season = (name: "Monsoon" | "Dry") =>
                mean(
                  s.series
                    .filter((p) => p.season === name)
                    .map((p) =>
                      metric === "wqi" ? p.wqi : metric === "do" ? p.do : metric === "nh3" ? p.nh3 : metric === "bod" ? p.bod ?? 0 : p.cod,
                    ),
                );
              return (
                <tr key={s.id}>
                  <td>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
                      <span className="dot" style={{ background: stationColor[s.id] }} />
                      <strong>{s.id}</strong> <span style={{ color: "var(--muted)" }}>{s.name}</span>
                    </span>
                  </td>
                  <td>
                    <span className={`class-badge class-${s.klass}`}>{s.klass}</span>
                  </td>
                  <td>{mean(values).toFixed(1)}</td>
                  <td>{sorted.length ? sorted[Math.floor(sorted.length / 2)].toFixed(1) : "—"}</td>
                  <td>{values.length ? Math.min(...values).toFixed(1) : "—"}</td>
                  <td>{values.length ? Math.max(...values).toFixed(1) : "—"}</td>
                  <td>{season("Monsoon").toFixed(1)}</td>
                  <td>{season("Dry").toFixed(1)}</td>
                  <td>{s.completeness}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ============================================================
   Comparison chart (equal linear Y-axis — F-04, F-05)
   ============================================================ */
function CompareChartSvg({
  metric,
  stations: chosen,
  labels,
}: {
  metric: Metric;
  stations: Station[];
  labels: string[];
}) {
  const cfg = metricMeta[metric];
  const padL = 58, padR = 96, padT = 24, padB = 46;
  const W = 920 - padL - padR;
  const H = 340 - padT - padB;
  const xAt = (i: number) => padL + (i / Math.max(labels.length - 1, 1)) * W;
  const yAt = (v: number) => padT + H - ((v - cfg.min) / (cfg.max - cfg.min)) * H;

  // NE Monsoon band: Nov 25 – Mar 26 (indexes 2..6 on the 15-month timeline)
  const mx1 = xAt(2);
  const mx2 = xAt(6);
  const ty = yAt(cfg.threshold);

  return (
    <svg
      id="compareChartSvg"
      viewBox="0 0 920 340"
      style={{ width: "100%", minWidth: "680px", height: "auto", display: "block" }}
    >
      {/* Shaded NE Monsoon band */}
      <rect x={mx1} y={padT} width={mx2 - mx1} height={H} fill="var(--monsoon-band)" />
      <text x={(mx1 + mx2) / 2} y={padT + 14} textAnchor="middle" fill="var(--muted)" fontSize="10.5" fontWeight="600">
        NE Monsoon
      </text>

      {/* Equal linear Y-axis ticks (F-04) */}
      {cfg.ticks.map((t) => (
        <g key={t}>
          <line x1={padL} y1={yAt(t)} x2={padL + W} y2={yAt(t)} stroke="var(--border)" strokeWidth="1" />
          <text x={padL - 10} y={yAt(t) + 4} textAnchor="end" fill="var(--muted)" fontSize="11.5" fontWeight="500">
            {t}
          </text>
        </g>
      ))}

      {/* X-axis labels */}
      {labels.map((m, i) =>
        i % 2 === 0 ? (
          <text key={`${m}-${i}`} x={xAt(i)} y={padT + H + 24} textAnchor="middle" fill="var(--muted)" fontSize="11.5">
            {m}
          </text>
        ) : null,
      )}

      {/* Threshold dashed line + high-contrast pill clear of curves (F-05) */}
      <line x1={padL} y1={ty} x2={padL + W} y2={ty} stroke="#DC2626" strokeWidth="1.8" strokeDasharray="6 4" />
      <g transform={`translate(${padL + W + 6}, ${ty - 11})`}>
        <rect width="84" height="22" rx="11" fill="#7F1D1D" />
        <text x="42" y="15" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
          {cfg.thLabel}
        </text>
      </g>

      {/* Station lines */}
      {chosen.map((s) => {
        let d = "";
        let open = false;
        s.series.forEach((_point, i) => {
          const v = metricValue(s, metric, i);
          if (v == null) {
            open = false;
            return;
          }
          d += `${open ? "L" : "M"}${xAt(i).toFixed(1)},${yAt(v).toFixed(1)} `;
          open = true;
        });
        return (
          <g key={s.id}>
            <path
              d={d}
              fill="none"
              stroke={stationColor[s.id]}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {s.series.map((_point, i) => {
              const v = metricValue(s, metric, i);
              if (v == null) return null;
              return (
                <circle key={i} cx={xAt(i)} cy={yAt(v)} r="4" fill={stationColor[s.id]} stroke="var(--card)" strokeWidth="1.5">
                  <title>{`${s.id} · ${s.name} — ${labels[i]}: ${v} ${cfg.unit}`}</title>
                </circle>
              );
            })}
            {/* Gap annotation for stations with truncated series (VL-02) */}
            {s.series.length < labels.length && s.series.length > 0 && (() => {
              const gi = s.series.length - 1;
              const gv = metricValue(s, metric, gi);
              if (gv == null) return null;
              return (
                <g>
                  <circle cx={xAt(gi)} cy={yAt(gv)} r="6" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="3 2" />
                  <text x={xAt(gi) + 8} y={yAt(gv) - 10} fill="var(--muted)" fontSize="10.5" fontWeight="600">
                    Missing Jul–Nov 2026 (probe fault)
                  </text>
                </g>
              );
            })()}
          </g>
        );
      })}
    </svg>
  );
}
