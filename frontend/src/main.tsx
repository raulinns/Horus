import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "katex/dist/katex.min.css";
import "./styles.css";
import "./design-system/index.css";
import "./shell.css";
import { App } from "./App";
import { KnowledgeApp } from "./KnowledgeApp";

const parameters = new URLSearchParams(window.location.search);
const query = parameters.get("mode") === "all" ? "?mode=all" : "";
const syntaxTest = parameters.has("syntax-test");
if (syntaxTest) window.history.replaceState(null, "", `/${query}${window.location.hash}`);
else if (/^\/knowledge\/[^/]+\/?$/.test(window.location.pathname)) {
  const folderId = decodeURIComponent(window.location.pathname.split("/")[2]!);
  window.history.replaceState(null, "", `/knowledge?${new URLSearchParams({ view: "folder", id: folderId })}${window.location.hash}`);
} else if (window.location.pathname === "/" || window.location.pathname === "/knowledge/") window.history.replaceState(null, "", `/knowledge${window.location.search}${window.location.hash}`);

createRoot(document.getElementById("root")!).render(<StrictMode>{syntaxTest ? <App /> : window.location.pathname === "/knowledge" ? <KnowledgeApp /> : <main className="horus-theme route-missing" data-theme="light"><h1>Page not available</h1><p>This part of Horus is not available yet.</p><a href="/knowledge">Go to Knowledge</a></main>}</StrictMode>);
