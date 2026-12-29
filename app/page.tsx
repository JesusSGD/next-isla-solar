"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { ChristmasOffice } from "@/components/office/ChristmasOffice";
import { SgdClock } from "@/components/sgd/SgdClock";
import {
  DEFAULT_AVATAR,
  EYE_STYLES,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFITS,
  SKIN_TONES,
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

  const cleanName = nameInput.trim().replace(/\s+/g, " ").slice(0, 24);

  if (joined) {
    return (
      <ChristmasOffice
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
          <div className="w-full text-left text-[#241e6c]">
            <p className="font-mono text-[11px] font-semibold tracking-wider uppercase opacity-80">
              Mundo 3D · iAgency
            </p>
            <h1
              className="text-3xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Isla Solar
            </h1>
          </div>

          <div className="h-64 w-full md:h-80">
            <AvatarPreview avatar={avatar} />
          </div>

          <div className="rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#241e6c] shadow-sm backdrop-blur-sm">
            {cleanName || "Tu personaje"} ·{" "}
            {OUTFITS.find((o) => o.id === avatar.outfit)?.name ?? "Urbano"}
          </div>
        </div>

        {/* Avatar Creator Form */}
        <form
          className="flex flex-col gap-4 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (!cleanName) return;
            try {
              localStorage.setItem(STORAGE_NAME_KEY, cleanName);
              localStorage.setItem(STORAGE_AVATAR_KEY, JSON.stringify(avatar));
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
          <div>
            <h2 className="text-lg font-semibold text-gray-12">
              Crea tu avatar
            </h2>
            <p className="text-xs text-gray-11">
              Personaliza tu rostro y estilo. Luego podrás probarte más ropa en
              la Boutique de la isla.
            </p>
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
                (hay 8 conjuntos en la tienda)
              </span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "m-street" as const, label: "Urbano (Hombre)" },
                { id: "f-chic" as const, label: "Chic Pastel (Mujer)" },
              ].map((opt) => {
                const active = avatar.outfit === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateAvatar({ outfit: opt.id })}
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
      </section>
    </main>
  );
}
