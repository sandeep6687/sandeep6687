import express from "express";
import { readFileSync, watchFile } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "../..");
const readmePath = resolve(repoRoot, "README.md");
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";

function renderPage() {
  const markdown = readFileSync(readmePath, "utf8");
  const body = marked.parse(markdown);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>README Preview</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #0d1117;
      --text: #c9d1d9;
      --muted: #8b949e;
      --border: #30363d;
      --link: #58a6ff;
      --code-bg: #161b22;
    }
  </style>
  <style>
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      line-height: 1.6;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 1;
      padding: 12px 24px;
      border-bottom: 1px solid var(--border);
      background: rgba(13, 17, 23, 0.95);
      backdrop-filter: blur(8px);
      font-size: 14px;
      color: var(--muted);
    }
    main {
      max-width: 980px;
      margin: 0 auto;
      padding: 32px 24px 64px;
    }
    a { color: var(--link); }
    img { max-width: 100%; height: auto; }
    pre, code {
      background: var(--code-bg);
      border-radius: 6px;
    }
    pre { padding: 16px; overflow: auto; }
    code { padding: 0.2em 0.4em; }
    pre code { padding: 0; background: transparent; }
    hr { border: 0; border-top: 1px solid var(--border); margin: 24px 0; }
  </style>
</head>
<body>
  <header>README preview · ${readmePath}</header>
  <main>${body}</main>
</body>
</html>`;
}

const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok", readme: readmePath });
});

app.get("/", (_req, res) => {
  res.type("html").send(renderPage());
});

watchFile(readmePath, { interval: 500 }, () => {
  console.log(`[readme-preview] Reloaded ${readmePath}`);
});

app.listen(port, host, () => {
  console.log(`[readme-preview] Serving ${readmePath} at http://${host}:${port}`);
});
