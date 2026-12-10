import http from "node:http";
import solid from "@solidjs/vite-plugin";
import { createServer } from "vite";

const vite = await createServer({
  appType: "custom",
  server: { middlewareMode: true },
  plugins: [solid({ ssr: true })],
});

http
  .createServer((req, res) =>
    vite.middlewares(req, res, async () => {
      const { render } = await vite.ssrLoadModule("/src/entry-server.tsx");
      const late = new URL(req.url, "http://localhost").searchParams.has("late");
      res.setHeader("content-type", "text/html");
      render(res, late);
    }),
  )
  .listen(3000, () => console.log("http://localhost:3000 (bug) and http://localhost:3000/?late (works)"));
