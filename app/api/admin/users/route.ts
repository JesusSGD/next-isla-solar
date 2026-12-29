import {
  ADMIN_EMAIL,
  SESSION_COOKIE,
  addAllowedEntry,
  getAllowedEntries,
  isAdminEmail,
  readCookie,
  removeAllowedEntry,
  verifySessionToken,
} from "@/lib/auth/allowlist";

export const dynamic = "force-dynamic";

function requireAdmin(request: Request) {
  const token = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  const session = verifySessionToken(token);
  if (!session || !isAdminEmail(session.email)) {
    return null;
  }
  return session;
}

function formatEntries(entries: string[]) {
  return entries.map((value) => ({
    value,
    kind: value.startsWith("@") ? ("domain" as const) : ("email" as const),
    isAdmin: value === ADMIN_EMAIL,
  }));
}

export async function GET(request: Request) {
  const session = requireAdmin(request);
  if (!session) {
    return Response.json(
      { error: "Acceso restringido al administrador." },
      { status: 403 },
    );
  }
  const { entries, storage } = await getAllowedEntries();
  return Response.json({
    admin: session.email,
    storage,
    entries: formatEntries(entries),
  });
}

export async function POST(request: Request) {
  const session = requireAdmin(request);
  if (!session) {
    return Response.json(
      { error: "Acceso restringido al administrador." },
      { status: 403 },
    );
  }
  let body: { entry?: unknown };
  try {
    body = (await request.json()) as { entry?: unknown };
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const result = await addAllowedEntry(
    typeof body.entry === "string" ? body.entry : "",
  );
  if (!result.ok) {
    return Response.json(
      { error: result.error, entries: formatEntries(result.entries) },
      { status: 400 },
    );
  }
  return Response.json({
    ok: true,
    storage: result.storage,
    entries: formatEntries(result.entries),
  });
}

export async function DELETE(request: Request) {
  const session = requireAdmin(request);
  if (!session) {
    return Response.json(
      { error: "Acceso restringido al administrador." },
      { status: 403 },
    );
  }
  let body: { entry?: unknown };
  try {
    body = (await request.json()) as { entry?: unknown };
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const result = await removeAllowedEntry(
    typeof body.entry === "string" ? body.entry : "",
  );
  if (!result.ok) {
    return Response.json(
      { error: result.error, entries: formatEntries(result.entries) },
      { status: 400 },
    );
  }
  return Response.json({
    ok: true,
    storage: result.storage,
    entries: formatEntries(result.entries),
  });
}
