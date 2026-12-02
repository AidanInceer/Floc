import { createServer } from "node:http";

import { createNotesLive } from "./src/server/notes/live/notes-live.ts";
import { attachNotesLive } from "./src/server/notes/live/live-socket.ts";
import { sessionResolver } from "./src/server/notes/live/live-session.ts";
import { limitWrites } from "./src/server/http/write-gate.ts";
import { limitReads, readLimiter, upgradeAllowed } from "./src/server/http/page-gate.ts";
import { setVisitorAddress, withVisitorAddress } from "./src/server/http/visitor-address.ts";
import { withRequestId } from "./src/server/http/request-id.ts";
import { shutdownLive } from "./src/server/notes/live/live-shutdown.ts";
import { stopTracing } from "./src/server/observability/tracing.ts";
import { log } from "./src/server/observability/log.ts";

const dev = process.argv.includes("--dev");
(process.env as Record<string, string>).NODE_ENV ??= dev ? "development" : "production";
const { default: next } = await import("next");

const port = Number(process.env.PORT ?? 3000);
(process.env as Record<string, string>).__NEXT_PRIVATE_ORIGIN ??= `http://127.0.0.1:${port}`;
const app = next({ dev, port });
await app.prepare();

const handle = app.getRequestHandler();
const reads = readLimiter();
const server = createServer(withRequestId(withVisitorAddress(limitReads(limitWrites(handle), reads))));
server.on("upgrade", (req) => setVisitorAddress(req));
const live = createNotesLive({ resolveUser: sessionResolver(`http://127.0.0.1:${port}`) });
attachNotesLive(server, live, app.getUpgradeHandler(), (req) => upgradeAllowed(req, reads));

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    void shutdownLive({
      live,
      closeServer: () => new Promise<void>((resolve) => server.close(() => resolve())),
      stopTracing,
      exit: (code) => process.exit(code),
    });
  });
}

server.listen(port, () => {
  log.info("floc-web ready", { port });
});
