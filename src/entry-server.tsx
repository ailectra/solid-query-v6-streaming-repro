import { generateHydrationScript, renderToStream } from "@solidjs/web";
import { App } from "./App";

const entry = `<script type="module" src="/src/entry-client.tsx"></script>`;

export function render(res: { write(chunk: string): void; end(): void }, late: boolean) {
  res.write(`<!DOCTYPE html><html><head>${generateHydrationScript()}`);
  // An async entry runs as soon as it loads, before the stream ends (like Vike's injectScriptsAt: "HTML_STREAM")
  if (!late) res.write(entry.replace("<script", "<script async"));
  res.write(`</head><body><div id="app">`);
  renderToStream(() => <App />).pipe({
    write: (chunk: string) => res.write(chunk),
    end: () => {
      res.write(`</div>${late ? entry : ""}</body></html>`);
      res.end();
    },
  });
}
