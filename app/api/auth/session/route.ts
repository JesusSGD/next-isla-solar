import {
  SESSION_COOKIE,
  readCookie,
  sessionCookieHeader,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth/allowlist";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const token = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  const session = verifySessionToken(token);
  if (!session) {
    return Response.json({ user: null });
  }
  // Sliding refresh: extend the 90-day session cookie on each visit so users stay logged in
  const refreshed = signSessionToken(session.email);
  return Response.json(
    { user: { email: session.email } },
    {
      headers: {
        "Set-Cookie": sessionCookieHeader(refreshed),
      },
    },
  );
}
