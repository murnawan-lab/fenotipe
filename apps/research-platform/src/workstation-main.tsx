import React from "react";
import ReactDOM from "react-dom/client";
import "katex/dist/katex.min.css";
import "./styles/design-system.css";
import { PublicWorkstationApp } from "@fenotipe/research-workstation";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PublicWorkstationApp />
  </React.StrictMode>,
);
