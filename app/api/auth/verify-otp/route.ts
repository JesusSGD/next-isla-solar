import {
  getAmplifyBackendConfig,
  isEmailAllowed,
  isValidEmailFormat,
  normalizeEmail,
  sessionCookieHeader,
  signSessionToken,
  verifyDevOtp,
} from "@/lib/auth/allowlist";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: unknown; otp?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; otp?: unknown };
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  const otp = typeof body.otp === "string" ? body.otp.replace(/\D/g, "") : "";

  if (!isValidEmailFormat(email) || otp.length !== 6) {
    return Response.json(
      { error: "Ingresa tu correo y el código de 6 dígitos." },
      { status: 400 },
    );
  }

  if (!(await isEmailAllowed(email))) {
    return Response.json(
      { error: "Este correo no está autorizado." },
      { status: 403 },
    );
  }

  const backend = getAmplifyBackendConfig();
  if (backend) {
    try {
      const origin =
        process.env.AMPLIFY_APP_URL || "https://next-isla-solar.amplify.app";
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Origin: origin,
      };
      if (backend.publishableKey) {
        headers["x-api-key"] = backend.publishableKey;
        headers["apikey"] = backend.publishableKey;
      }
      const res = await fetch(`${backend.url}/auth/sign-in/email-otp`, {
        method: "POST",
        headers,
        body: JSON.stringify({ email, otp }),
      });
      if (!res.ok) {
        return Response.json(
          { error: "Código incorrecto o expirado. Solicita uno nuevo." },
          { status: 401 },
        );
      }
    } catch (err) {
      console.error("[auth/verify-otp] Network error:", err);
      return Response.json(
        { error: "Error verificando el código." },
        { status: 502 },
      );
    }
  } else {
    if (!verifyDevOtp(email, otp)) {
      return Response.json(
        { error: "Código incorrecto o expirado. Solicita uno nuevo." },
        { status: 401 },
      );
    }
  }

  const token = signSessionToken(email);
  return Response.json(
    { ok: true, user: { email } },
    {
      headers: {
        "Set-Cookie": sessionCookieHeader(token),
      },
    },
  );
}
