import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SunShadowApp } from "../src/app/SunShadowApp";
import "../app/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SunShadowApp />
  </StrictMode>,
);
