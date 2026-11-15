import React from "react"
import { createRoot } from "react-dom/client"
import { Analytics } from "@vercel/analytics/react"
import MarginaliaPortfolioTemplate from "./components/ui/marginalia-portfolio-template"
import { portfolio } from "./portfolio"
import "./styles.css"

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MarginaliaPortfolioTemplate {...portfolio} />
    <Analytics />
  </React.StrictMode>,
)
