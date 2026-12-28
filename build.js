import { build } from "esbuild";
import fs from "node:fs";
fs.mkdirSync("dist/server", { recursive: true });
const output = await build({
  entryPoints: ["app.jsx"],
  external: ["/report.js"],
  bundle: true,
  minify: true,
  outfile: "app.js",
  write: false,
  loader: { ".woff2": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"' },
});
const assets = {
  "/": [
    "text/html",
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BriefReady | Project brief reviewer</title><link rel="stylesheet" href="/app.css"><script defer src="/app.js"></script></head><body><div id="root"></div></body></html>',
  ],
};
for (const file of output.outputFiles)
  assets["/" + file.path.split("/").pop()] = [
    file.path.endsWith("css") ? "text/css" : "text/javascript",
    file.text,
  ];
fs.mkdirSync("web", { recursive: true });
for (const [path, [type, body]] of Object.entries(assets))
  fs.writeFileSync(path === "/" ? "web/index.html" : "web" + path, body);
await build({
  entryPoints: ["pdf.js"],
  bundle: true,
  minify: true,
  format: "esm",
  outfile: "web/report.js",
});
fs.copyFileSync(
  "node_modules/dejavu-fonts-ttf/ttf/DejaVuSans.ttf",
  "web/report-font.ttf",
);
fs.copyFileSync(
  "node_modules/dejavu-fonts-ttf/LICENSE",
  "web/font-license.txt",
);
