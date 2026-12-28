import { review } from "./model.js";
import fs from "node:fs";
const files = Object.fromEntries(
  [
    ["/report.js", "report.js", "text/javascript"],
    ["/report-font.ttf", "report-font.ttf", "font/ttf"],
    ["/font-license.txt", "font-license.txt", "text/plain"],
    ["/", "index.html", "text/html"],
    ["/app.js", "app.js", "text/javascript"],
    ["/app.css", "app.css", "text/css"],
  ].map(([path, file, type]) => [path, [type, fs.readFileSync("web/" + file)]]),
);
export default {
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path === "/api/analyze" && req.method === "POST") {
      if (Number(req.headers.get("Content-Length")) > 40000)
        return new Response(null, { status: 413 });
      const input = await req.json().catch(() => null);
      if (
        typeof input?.text !== "string" ||
        input.text.length > 5000 ||
        !/[\p{L}\p{N}]/u.test(input.text)
      )
        return new Response(null, { status: 400 });
      return Response.json(review(input.text), {
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (!files[path]) return new Response("Not found", { status: 404 });
    return new Response(files[path][1], {
      headers: {
        "Content-Type": files[path][0] + "; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  },
};
