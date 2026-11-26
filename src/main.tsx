import "./lib/legacyRedirect"
import "./lib/theme"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App"
import { loadEntries } from "./data/store"
import "./index.css"

void loadEntries()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
