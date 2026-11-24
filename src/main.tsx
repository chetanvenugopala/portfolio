import React from "react"
import { createRoot } from "react-dom/client"
import { SpeedInsights } from "@vercel/speed-insights/react"
import MarginaliaPortfolioTemplate from "./components/ui/marginalia-portfolio-template"
import { portfolio } from "./portfolio"
import "./styles.css"

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MarginaliaPortfolioTemplate {...portfolio} />
    <SpeedInsights />
  </React.StrictMode>,
)
