import {
  checkOtpCooldown,
  createDevOtp,
  getAmplifyBackendConfig,
  isEmailAllowed,
  isValidEmailFormat,
  normalizeEmail,
} from "@/lib/auth/allowlist";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: unknown };
  try {
    body = (await request.json()) as { email?: unknown };
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  if (!isValidEmailFormat(email)) {
    return Response.json(
      { error: "Ingresa un correo electrónico válido." },
      { status: 400 },
    );
  }

  if (!(await isEmailAllowed(email))) {
    return Response.json(
      {
        error:
          "Este correo o dominio no está autorizado para ingresar a Isla Solar.",
      },
      { status: 403 },
    );
  }

  const waitSec = checkOtpCooldown(email);
  if (waitSec > 0) {
    return Response.json(
      {
        error: `Espera ${waitSec}s antes de pedir otro código para este correo.`,
      },
      { status: 429 },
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
        headers["apikey"] = backend.publishableKey;
      }
      const res = await fetch(
        `${backend.url}/auth/email-otp/send-verification-otp`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ email, type: "sign-in" }),
        },
      );
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        console.error("[auth/send-otp] Amplify Auth error:", res.status, errText);
        return Response.json(
          {
            error:
              "No pudimos enviar el código en este momento. Intenta de nuevo en unos segundos.",
          },
          { status: 502 },
        );
      }
      console.log("[auth/send-otp] Amplify Auth OTP sent for", email);
      return Response.json({ ok: true, mode: "amplify" });
    } catch (err) {
      console.error("[auth/send-otp] Network error:", err);
      return Response.json(
        { error: "Error conectando con el servicio de correo." },
        { status: 502 },
      );
    }
  }

  // Local dev fallback when AMPLIFY_BACKEND_URL is not configured yet
  const code = createDevOtp(email);
  console.log(`\n[Isla Solar · DEV OTP] Código para ${email}: ${code}\n`);
  return Response.json({
    ok: true,
    mode: "local-dev",
    ...(process.env.NODE_ENV !== "production" ? { devCode: code } : {}),
  });
}
