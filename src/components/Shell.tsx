import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useApp } from "../state";
import { MOCKUP_GLOSSARY } from "../data/mockup";

const links = [
  { to: "/", label: "Map", tab: "map", end: true },
  { to: "/compare", label: "Compare", tab: "compare", end: false },
  { to: "/upload", label: "Upload & QA", tab: "upload", end: false },
  { to: "/archive", label: "Archive & API", tab: "archive", end: false },
];

export function Shell() {
  const { compareIds, message, theme, toggleTheme } = useApp();
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [bannerHidden, setBannerHidden] = useState(false);

  return (
    <div className="app">
      <header className="app-header">
        <Link className="brand" to="/">
          <span className="brand-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.2S5 10 5 14.8a7 7 0 0 0 14 0C19 10 12 2.2 12 2.2Zm0 17.6a5 5 0 0 1-5-5c0-2.5 2.6-6.6 5-9.5 2.4 2.9 5 7 5 9.5a5 5 0 0 1-5 5Z" />
            </svg>
          </span>
          <span className="brand-text">
            waterpedia <span className="brand-um">UM</span>
          </span>
        </Link>

        <nav className="nav-tabs" aria-label="Primary navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-tab${isActive ? " active" : ""}`}
            >
              {link.label}
              {link.tab === "compare" && compareIds.length > 0 && (
                <span className="tab-badge">{compareIds.length}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <span className="scope-pill">
            <span className="scope-dot" />
            UM · Varsity Lake
          </span>
          <button className="icon-btn" onClick={() => setGlossaryOpen(true)} title="Open plain-language Glossary">
            <span>(?)</span> <span>Glossary</span>
          </button>
          <button className="icon-btn" onClick={toggleTheme} title="Toggle Light/Dark theme">
            <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <div className="user-pill" title="Signed in as Zhiming Chen (Persona 02)">
            <span className="user-avatar">ZC</span>
            <span className="user-meta" style={{ lineHeight: 1.2 }}>
              <strong style={{ display: "block", fontSize: "11.5px" }}>Zhiming Chen</strong>
              <span style={{ fontSize: "10px", color: "var(--muted)" }}>UM scientist</span>
            </span>
          </div>
        </div>
      </header>

      <main className="main-container">
        <Outlet />
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `nav-tab${isActive ? " active" : ""}`}
          >
            <span aria-hidden="true">
              {link.tab === "map" ? "🗺️" : link.tab === "compare" ? "📈" : link.tab === "upload" ? "📤" : "🗄️"}
            </span>
            <span>{link.label.replace(" & QA", "").replace(" & API", "")}</span>
          </NavLink>
        ))}
      </nav>

      {/* Glossary Modal */}
      {glossaryOpen && (
        <div className="modal-backdrop open" onClick={(event) => { if (event.target === event.currentTarget) setGlossaryOpen(false); }}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="glossaryTitle">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <div>
                <div className="section-eyebrow">Plain-Language Guide</div>
                <h2 id="glossaryTitle" style={{ fontSize: "22px" }}>Water Quality Glossary</h2>
              </div>
              <button className="pill-btn" onClick={() => setGlossaryOpen(false)}>✕ Close</button>
            </div>
            <div className="glossary-grid">
              {MOCKUP_GLOSSARY.map((item) => (
                <div key={item.term} className="glossary-item">
                  <strong>{item.term}</strong> — {item.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {message && (
        <div className="toast show" role="status" aria-live="polite">
          ✓ <span>{message}</span>
        </div>
      )}

      {/* Dismissible Prototype Banner */}
      {!bannerHidden && (
        <div className="proto-banner">
          <span>Prototype Hi-Fi Mockup · Unified Design System (Resolves Feedback Log F-01–F-15) · Illustrative values marked.</span>
          <button onClick={() => setBannerHidden(true)} style={{ color: "var(--accent)", fontWeight: 700, padding: "2px 6px" }}>
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
