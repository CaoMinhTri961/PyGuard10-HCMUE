import "./design/fonts.css";
import "./design/tokens.css";
import "./design/base.css";
import "./ui/ui.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { startPython } from "./session/store";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (document.readyState === "complete") startPython();
else window.addEventListener("load", startPython, { once: true });
