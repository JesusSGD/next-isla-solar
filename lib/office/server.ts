import { Office } from "./room";

declare global {
  var islandOffice: Office | undefined;
}

function getRoom(): Office {
  if (!(globalThis.islandOffice instanceof Office)) {
    globalThis.islandOffice = new Office();
  }
  return globalThis.islandOffice;
}

export function perform(id: string, command: unknown) {
  return getRoom().act(id, command);
}

export function stream(id: string, label: string, signal: AbortSignal) {
  const room = getRoom();
  const encoder = new TextEncoder();
  let close: () => void;
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const write = (data: string) =>
        controller.enqueue(encoder.encode(data + "\n\n"));
      write("event: identity\ndata: " + JSON.stringify(id));
      const leave = room.join(
        id,
        label,
        (snapshot) => write("data: " + snapshot),
        Date.now(),
      );
      const heartbeat = setInterval(() => write(": ping"), 15000);
      const renew = setTimeout(() => write("event: renew\ndata: {}"), 225000);
      const refresh = setTimeout(() => close(), 240000);
      let done = false;
      close = () => {
        if (done) return;
        done = true;
        clearInterval(heartbeat);
        clearTimeout(renew);
        clearTimeout(refresh);
        signal.removeEventListener("abort", close);
        leave();
        if (controller.desiredSize !== null && !cancelled) controller.close();
      };
      if (signal.aborted) close();
      else signal.addEventListener("abort", close, { once: true });
    },
    cancel() {
      cancelled = true;
      close();
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "private, no-store, no-transform",
      "X-Accel-Buffering": "no",
      "Content-Encoding": "identity",
    },
  });
}
