import { perform, stream } from "@/lib/office/server";
import { sanitizeAvatar } from "@/lib/office/avatar";

export const dynamic = "force-dynamic";

function sanitizeId(raw: string | null) {
  if (!raw) return "";
  return raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
}

function sanitizeName(raw: string | null) {
  if (!raw) return "";
  return raw.trim().replace(/\s+/g, " ").slice(0, 24);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = sanitizeId(searchParams.get("id"));
  const name = sanitizeName(searchParams.get("name"));
  if (!id || !name) {
    return new Response("Missing id or name", { status: 400 });
  }
  return stream(id, name, request.signal);
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  if (!payload || typeof payload !== "object") {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const { id, command, name, avatar } = payload as {
    id?: unknown;
    command?: unknown;
    name?: unknown;
    avatar?: unknown;
  };
  const cleanId = typeof id === "string" ? sanitizeId(id) : "";
  if (!cleanId) {
    return Response.json({ error: "offline" }, { status: 400 });
  }
  const cleanName = typeof name === "string" ? sanitizeName(name) : undefined;
  const result = perform(cleanId, command, {
    name: cleanName || undefined,
    avatar: avatar ? sanitizeAvatar(avatar) : undefined,
  });
  return Response.json(result);
}
