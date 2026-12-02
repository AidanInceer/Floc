import type { Hocuspocus } from "@hocuspocus/server";

const SHUTDOWN_GRACE_MS = 10_000;

const FLUSH_ROUNDS = 5;

type Flushable = Pick<Hocuspocus, "closeConnections" | "documents" | "debouncer">;

async function flushStores(live: Flushable): Promise<void> {
  for (let round = 0; round < FLUSH_ROUNDS; round++) {
    const pending = [...live.documents.values()]
      .map((document) => `onStoreDocument-${document.name}`)
      .filter((id) => live.debouncer.isDebounced(id));
    if (pending.length === 0) return;
    await Promise.allSettled(pending.map((id) => live.debouncer.executeNow(id)));
  }
}

export async function shutdownLive(options: {
  live: Flushable;
  closeServer: () => Promise<void>;
  stopTracing: () => Promise<void>;
  exit: (code: number) => void;
  graceMs?: number;
}): Promise<void> {
  const force = setTimeout(() => options.exit(0), options.graceMs ?? SHUTDOWN_GRACE_MS);
  force.unref();
  options.live.closeConnections();
  const closing = options.closeServer();
  await Promise.allSettled([flushStores(options.live), options.stopTracing()]);
  await closing;
  clearTimeout(force);
  options.exit(0);
}
