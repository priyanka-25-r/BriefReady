import http from "node:http";
import worker from "./worker.js";
http
  .createServer(async (req, res) => {
    try {
      const chunks = [];
      let n = 0;
      for await (const chunk of req) {
        if ((n += chunk.length) > 40000) {
          res.writeHead(413);
          res.end();
          return;
        }
        chunks.push(chunk);
      }
      const result = await worker.fetch(
        new Request("http://localhost" + req.url, {
          method: req.method,
          headers: req.headers,
          body: chunks.length ? Buffer.concat(chunks) : undefined,
        }),
      );
      res.writeHead(result.status, Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
    } catch {
      res.writeHead(400);
      res.end();
    }
  })
  .listen(Number(process.env.PORT || 3000), "0.0.0.0");
