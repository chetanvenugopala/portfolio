import React from "react"
import { createRoot } from "react-dom/client"
import PortfolioTemplate from "./components/ui/portfolio-template"
import { portfolio } from "./portfolio"
import "./styles.css"

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PortfolioTemplate {...portfolio} />
  </React.StrictMode>,
)
