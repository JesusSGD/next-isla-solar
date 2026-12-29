import {
  SESSION_COOKIE,
  readCookie,
  verifySessionToken,
} from "@/lib/auth/allowlist";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const token = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  const session = verifySessionToken(token);
  return Response.json({ user: session ? { email: session.email } : null });
}
