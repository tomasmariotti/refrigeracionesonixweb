import { defineConfig } from "vite";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

// Dev-only endpoint: the page posts each rendered poster frame here (POST /__poster?name=d-0.webp)
// and it is written to public/posters/. Used once to make the static fallback from the real scene.
const posterWriter = {
  name: "poster-writer",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__poster", (req, res) => {
      const name = new URL(req.url, "http://x").searchParams.get("name") || "";
      if (req.method !== "POST" || !/^[a-z]-\d\.(webp|jpg)$/.test(name)) { res.statusCode = 400; return res.end("bad"); }
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        const dir = resolve(__dirname, "public/posters");
        mkdirSync(dir, { recursive: true });
        writeFileSync(resolve(dir, name), Buffer.concat(chunks));
        res.end("ok");
      });
    });
  },
};

export default defineConfig({
  plugins: [posterWriter],
  build: {
    target: "es2019",
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        // three.js in its own chunk: it is only fetched when the device can run the scene
        manualChunks: (id) => (id.includes("node_modules/three") ? "three" : undefined),
      },
    },
  },
});
