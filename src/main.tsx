import React from "react"
import { createRoot } from "react-dom/client"
import SwitchboardPortfolio from "./SwitchboardPortfolio"

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SwitchboardPortfolio />
  </React.StrictMode>,
)
