import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/global.css";

const root = document.getElementById("root");
if (!root) throw new Error("Root element missing");

// Lock the layout so browser zoom (Ctrl +/−) doesn't reflow the page:
// counter-scale the body by whatever the current zoom factor is relative
// to the zoom level the page was loaded at.
const BASELINE_DPR = window.devicePixelRatio;
function lockBrowserZoom() {
  document.body.style.zoom = String(BASELINE_DPR / window.devicePixelRatio);
}
lockBrowserZoom();
window.addEventListener("resize", lockBrowserZoom);

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
