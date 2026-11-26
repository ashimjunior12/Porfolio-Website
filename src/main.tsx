import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App"
import { loadEntries } from "./data/store"
import "./lib/theme"
import "./index.css"

// The old single-file site used hash routes (#blog, #read/<id>, #admin); send them to the real paths.
const legacy = location.hash.match(/^#(about|blog|notes|tech|search|admin|read\/.+)$/)
if (legacy && location.pathname === "/") {
  const path = legacy[1] === "about" ? "/" : `/${legacy[1]}`
  history.replaceState(null, "", path)
}

void loadEntries()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
