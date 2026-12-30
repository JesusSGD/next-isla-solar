"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Office } from "@/components/office/Office";
import { SgdClock } from "@/components/sgd/SgdClock";
import {
  DEFAULT_AVATAR,
  EYE_STYLES,
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
  STARTER_PRESETS,
  getTop,
  sanitizeAvatar,
  type AvatarConfig,
} from "@/lib/office/avatar";

const AvatarPreview = dynamic(
  () =>
    import("@/components/office/AvatarPreview").then((m) => m.AvatarPreview),
  { ssr: false },
);

const STORAGE_NAME_KEY = "isla-solar-name";
const STORAGE_AVATAR_KEY = "isla-solar-avatar";
const SESSION_ID_KEY = "isla-solar-player-id";

function getOrCreatePlayerId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_ID_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `player_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return `player_${Date.now()}`;
  }
}

export default function HomePage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [otpStep, setOtpStep] = useState<"email" | "code">("email");
  const [otpInput, setOtpInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [devCodeHint, setDevCodeHint] = useState("");

  const [nameInput, setNameInput] = useState("");
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [joined, setJoined] = useState<{
    id: string;
    name: string;
    avatar: AvatarConfig;
  } | null>(null);

  useEffect(() => {
    try {
      const savedName = localStorage.getItem(STORAGE_NAME_KEY);
      if (savedName) setNameInput(savedName);
      const savedAvatar = localStorage.getItem(STORAGE_AVATAR_KEY);
      if (savedAvatar) {
        setAvatar(sanitizeAvatar(JSON.parse(savedAvatar)));
      }
    } catch {
      // Ignore storage errors.
    }

    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data: { user?: { email?: string } | null }) => {
        if (data.user?.email) {
          setUserEmail(data.user.email);
        }
      })
      .catch(() => {
        // Ignore session fetch errors.
      })
      .finally(() => setAuthChecked(true));
  }, []);

  function updateAvatar(patch: Partial<AvatarConfig>) {
    setAvatar((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_AVATAR_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }

  async function handleSendOtp(event: React.FormEvent) {
    event.preventDefault();
    setAuthError("");
    setDevCodeHint("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        devCode?: string;
      };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "No se pudo enviar el código.");
        return;
      }
      if (data.devCode) setDevCodeHint(data.devCode);
      setOtpInput("");
      setOtpStep("code");
    } catch {
      setAuthError("Error de red al enviar el código.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleVerifyOtp(event: React.FormEvent) {
    event.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, otp: otpInput }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: { email: string };
      };
      if (!res.ok || !data.ok || !data.user?.email) {
        setAuthError(data.error || "Código inválido o expirado.");
        return;
      }
      setUserEmail(data.user.email);
      setDevCodeHint("");
    } catch {
      setAuthError("Error de red al verificar el código.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUserEmail(null);
    setOtpStep("email");
    setOtpInput("");
    setDevCodeHint("");
    setJoined(null);
  }

  const cleanName = nameInput.trim().replace(/\s+/g, " ").slice(0, 24);

  if (joined && userEmail) {
    return (
      <Office
        playerId={joined.id}
        playerName={joined.name}
        initialAvatar={joined.avatar}
        onAvatarChange={(next) => {
          updateAvatar(next);
          setJoined((prev) => (prev ? { ...prev, avatar: next } : prev));
        }}
        onLeave={() => setJoined(null)}
        clock={<SgdClock placement="header" />}
      />
    );
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gray-1 px-4 py-8 text-gray-12">
      <div className="fixed top-4 right-4 z-20">
        <SgdClock placement="header" />
      </div>

      <section className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-gray-6 bg-gray-2 shadow-xl md:grid-cols-[1fr_1.25fr]">
        {/* Live 3D Avatar Preview */}
        <div className="relative flex min-h-72 flex-col items-center justify-between bg-gradient-to-b from-[#a8ded2] via-[#e8f0c8] to-[#ffe6b5] p-6 md:min-h-[540px]">
          <div className="flex w-full items-start justify-between gap-3 text-left text-[#241e6c]">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider uppercase opacity-80">
                Mundo 3D
              </p>
              <h1
                className="text-3xl font-semibold tracking-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Isla Solar
              </h1>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/iagency-logo-light.png"
              alt="iAgency"
              className="h-14 w-14 shrink-0 object-contain mix-blend-multiply"
            />
          </div>

          <div className="h-64 w-full md:h-80">
            <AvatarPreview avatar={avatar} />
          </div>

          <div className="rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#241e6c] shadow-sm backdrop-blur-sm">
            {cleanName || "Tu personaje"} · {getTop(avatar.top).name}
          </div>
        </div>

        {/* Right Panel: Email 6-digit OTP Login OR Avatar Creator */}
        {!authChecked ? (
          <div className="flex flex-col items-center justify-center p-8 text-sm text-gray-11">
            Verificando sesión…
          </div>
        ) : !userEmail ? (
          <div className="flex flex-col justify-center gap-5 p-6 sm:p-8">
            <div>
              <span className="inline-block rounded-full bg-accent-9/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider uppercase text-accent-11">
                Acceso por código
              </span>
              <h2 className="mt-2 text-2xl font-semibold text-gray-12">
                {otpStep === "email"
                  ? "Ingresa con tu correo"
                  : "Revisa tu correo"}
              </h2>
              <p className="mt-1 text-sm text-gray-11">
                {otpStep === "email"
                  ? "Te enviaremos un código de 6 dígitos para entrar sin contraseña."
                  : `Enviamos un código de 6 dígitos a ${emailInput.trim().toLowerCase()}.`}
              </p>
            </div>

            {otpStep === "email" ? (
              <form className="flex flex-col gap-4" onSubmit={handleSendOtp}>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="login-email"
                    className="text-xs font-semibold tracking-wide text-gray-11 uppercase"
                  >
                    Correo electrónico
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoFocus
                    required
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="tu@correo.com"
                    className="h-11 w-full rounded-xl border border-gray-6 bg-gray-1 px-3.5 text-sm text-gray-12 placeholder:text-gray-11 focus:border-accent-9 focus:outline-none"
                  />
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading || !emailInput.trim()}
                  className="h-11 w-full cursor-pointer rounded-full bg-accent-9 px-5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-10 disabled:pointer-events-none disabled:opacity-45"
                >
                  {authLoading ? "Enviando código…" : "Enviar código de 6 dígitos"}
                </button>
              </form>
            ) : (
              <form className="flex flex-col gap-4" onSubmit={handleVerifyOtp}>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="login-otp"
                    className="text-xs font-semibold tracking-wide text-gray-11 uppercase"
                  >
                    Código de 6 dígitos
                  </label>
                  <input
                    id="login-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    required
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) =>
                      setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="h-12 w-full rounded-xl border border-gray-6 bg-gray-1 px-4 text-center font-mono text-2xl tracking-[0.4em] text-gray-12 placeholder:text-gray-8 focus:border-accent-9 focus:outline-none"
                  />
                </div>

                {devCodeHint && (
                  <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-900">
                    Modo local sin Amplify Backend: tu código de prueba es{" "}
                    <strong className="font-mono text-sm">{devCodeHint}</strong>
                  </p>
                )}

                {authError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading || otpInput.length !== 6}
                  className="h-11 w-full cursor-pointer rounded-full bg-accent-9 px-5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-10 disabled:pointer-events-none disabled:opacity-45"
                >
                  {authLoading ? "Verificando…" : "Verificar y continuar"}
                </button>

                <div className="flex items-center justify-between text-xs text-gray-11">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep("email");
                      setAuthError("");
                      setDevCodeHint("");
                    }}
                    className="cursor-pointer underline-offset-2 hover:text-gray-12 hover:underline"
                  >
                    Cambiar correo
                  </button>
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={(e) => void handleSendOtp(e)}
                    className="cursor-pointer underline-offset-2 hover:text-gray-12 hover:underline disabled:opacity-50"
                  >
                    Reenviar código
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* Avatar Creator Form (authenticated) */
          <form
            className="flex flex-col gap-4 p-6"
            onSubmit={(event) => {
              event.preventDefault();
              if (!cleanName) return;
              try {
                localStorage.setItem(STORAGE_NAME_KEY, cleanName);
                localStorage.setItem(
                  STORAGE_AVATAR_KEY,
                  JSON.stringify(avatar),
                );
              } catch {
                // Ignore storage errors.
              }
              setJoined({
                id: getOrCreatePlayerId(),
                name: cleanName,
                avatar,
              });
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-gray-12">
                  Crea tu avatar
                </h2>
                <p className="text-xs text-gray-11">
                  Conectado como{" "}
                  <span className="font-medium text-gray-12">{userEmail}</span>
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {userEmail === "jesusgilberdugo@gmail.com" && (
                  <Link
                    href="/admin"
                    className="rounded-full bg-accent-9 px-3 py-1 text-xs font-semibold text-accent-contrast transition-colors hover:bg-accent-10"
                  >
                    Usuarios
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-full border border-gray-6 bg-gray-1 px-3 py-1 text-xs font-medium text-gray-11 hover:bg-gray-3 hover:text-gray-12"
                >
                  Salir
                </button>
              </div>
            </div>

            {/* Name */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="player-name"
                className="text-xs font-semibold tracking-wide text-gray-11 uppercase"
              >
                Nombre
              </label>
              <input
                id="player-name"
                type="text"
                autoFocus
                required
                maxLength={24}
                value={nameInput}
                onChange={(event) => setNameInput(event.target.value)}
                placeholder="Ej. Jesús o Lu"
                className="h-10 w-full rounded-xl border border-gray-6 bg-gray-1 px-3.5 text-sm text-gray-12 placeholder:text-gray-11 focus:border-accent-9 focus:outline-none"
              />
            </div>

            {/* Skin Tone */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-gray-11 uppercase">
                Color de piel
              </span>
              <div className="flex flex-wrap gap-2">
                {SKIN_TONES.map((tone) => {
                  const active = avatar.skin === tone.hex;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      title={tone.name}
                      aria-label={tone.name}
                      aria-pressed={active}
                      onClick={() => updateAvatar({ skin: tone.hex })}
                      className={`h-8 w-8 cursor-pointer rounded-full border-2 transition-transform hover:scale-105 ${
                        active
                          ? "scale-110 border-accent-9 ring-2 ring-accent-9/35"
                          : "border-black/15"
                      }`}
                      style={{ backgroundColor: tone.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Eyes */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-gray-11 uppercase">
                Tipo de ojos
              </span>
              <div className="flex flex-wrap gap-1.5">
                {EYE_STYLES.map((eye) => {
                  const active = avatar.eyes === eye.id;
                  return (
                    <button
                      key={eye.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updateAvatar({ eyes: eye.id })}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "border-accent-9 bg-accent-9 text-accent-contrast"
                          : "border-gray-6 bg-gray-1 text-gray-12 hover:bg-gray-3"
                      }`}
                    >
                      {eye.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hair Style */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-gray-11 uppercase">
                Cabello
              </span>
              <div className="flex flex-wrap gap-1.5">
                {HAIR_STYLES.map((hair) => {
                  const active = avatar.hairStyle === hair.id;
                  return (
                    <button
                      key={hair.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updateAvatar({ hairStyle: hair.id })}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "border-accent-9 bg-accent-9 text-accent-contrast"
                          : "border-gray-6 bg-gray-1 text-gray-12 hover:bg-gray-3"
                      }`}
                    >
                      {hair.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hair Color (always rendered to prevent layout shift when bald) */}
            <div
              className={`flex flex-col gap-1.5 transition-opacity ${
                avatar.hairStyle === "bald"
                  ? "pointer-events-none opacity-35"
                  : ""
              }`}
              aria-disabled={avatar.hairStyle === "bald"}
            >
              <span className="text-xs font-semibold tracking-wide text-gray-11 uppercase">
                Color de cabello
              </span>
              <div className="flex flex-wrap gap-2">
                {HAIR_COLORS.map((color) => {
                  const active = avatar.hairColor === color.hex;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      disabled={avatar.hairStyle === "bald"}
                      title={color.name}
                      aria-label={color.name}
                      aria-pressed={active}
                      onClick={() => updateAvatar({ hairColor: color.hex })}
                      className={`h-7 w-7 cursor-pointer rounded-full border-2 transition-transform hover:scale-105 ${
                        active
                          ? "scale-110 border-accent-9 ring-2 ring-accent-9/35"
                          : "border-black/15"
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Starter Outfit */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-gray-11 uppercase">
                Estilo inicial{" "}
                <span className="font-normal normal-case text-gray-11">
                  (combina prendas en la tienda)
                </span>
              </span>
              <div className="grid grid-cols-3 gap-2">
                {STARTER_PRESETS.map((opt) => {
                  const active =
                    avatar.top === opt.top &&
                    avatar.bottom === opt.bottom &&
                    avatar.shoes === opt.shoes;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        updateAvatar({
                          top: opt.top,
                          bottom: opt.bottom,
                          shoes: opt.shoes,
                        })
                      }
                      className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                        active
                          ? "border-accent-9 bg-accent-9 text-accent-contrast"
                          : "border-gray-6 bg-gray-1 text-gray-12 hover:bg-gray-3"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={!cleanName}
              className="mt-1 h-11 w-full cursor-pointer rounded-full bg-accent-9 px-5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-10 disabled:pointer-events-none disabled:opacity-45"
            >
              Entrar a la isla
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
