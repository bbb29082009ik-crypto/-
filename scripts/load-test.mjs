// Run after npm run build. Only test a private loopback preview.
import { preview } from "vite";
import { readFile } from "node:fs/promises";
import { get } from "node:http";
const html = await readFile("dist/index.html", "utf8");
const files = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m => m[1]);
if (!files.length) throw Error("Missing Vite assets");
const routes = ["/", "/account", "/destinations", "/places/2", "/countries/KG", "/planner", "/favorites", "/budget", ...files, "/place2.webp"];
const server = await preview({ preview: { host: "127.0.0.1", port: 4497, strictPort: true, open: false } });
async function request(path) {
  return new Promise(resolve => {
    const req = get("http://127.0.0.1:4497" + path, res => {
      let bytes = 0;
      res.on("data", chunk => { bytes += chunk.length; });
      const type = res.headers["content-type"] || "";
      const expected = path.endsWith(".js") ? "javascript" : path.endsWith(".css") ? "css" : path.endsWith(".webp") ? "image" : "html";
      res.on("end", () => resolve(res.statusCode === 200 && type.includes(expected) && bytes > 0));
      res.on("error", () => resolve(false));
    });
    req.setTimeout(10000, () => req.destroy());
    req.on("error", () => resolve(false));
  });
}
try {
  for (const [clients, rounds] of [[1, 2], [10, 3], [40, 4], [80, 3], [5, 3]]) {
    const times = [];
    let errors = 0;
    const start = performance.now();
    await Promise.all(Array.from({ length: clients }, async (_, i) => {
      for (let n = 0; n < rounds * routes.length; n++) {
        const t = performance.now();
        if (!await request(routes[(i + n) % routes.length])) errors++;
        times.push(performance.now() - t);
      }
    }));
    const rps = Math.round(times.length * 1000 / (performance.now() - start));
    times.sort((a,b) => a-b);
    const percentile = p => Math.round(times[Math.ceil(p * times.length) - 1]);
    console.log({ clients, requests: times.length, errors, rps, p95ms: percentile(.95), p99ms: percentile(.99) });
    if (errors) process.exitCode = 1;
  }
} finally {
  await server.close();
}
