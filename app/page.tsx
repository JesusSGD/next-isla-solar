"use client";

import { CameraIcon, Cross2Icon } from "@radix-ui/react-icons";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { ChristmasOffice } from "@/components/office/ChristmasOffice";
import { SgdClock } from "@/components/sgd/SgdClock";
import { compressPhotoToDataUrl } from "@/utils/photo-upload";

const STORAGE_NAME_KEY = "isla-solar-name";
const STORAGE_PHOTO_KEY = "isla-solar-photo";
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
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [joined, setJoined] = useState<{
    id: string;
    name: string;
    photo?: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedName = localStorage.getItem(STORAGE_NAME_KEY);
      if (savedName) setNameInput(savedName);
      const savedPhoto = localStorage.getItem(STORAGE_PHOTO_KEY);
      if (savedPhoto) setPhotoDataUrl(savedPhoto);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  function savePhoto(next: string) {
    setPhotoDataUrl(next);
    try {
      if (next) localStorage.setItem(STORAGE_PHOTO_KEY, next);
      else localStorage.removeItem(STORAGE_PHOTO_KEY);
    } catch {
      // Ignore storage errors.
    }
  }

  const cleanName = nameInput.trim().replace(/\s+/g, " ").slice(0, 24);

  if (joined) {
    return (
      <ChristmasOffice
        playerId={joined.id}
        playerName={joined.name}
        initialPhoto={joined.photo}
        onPhotoChange={(next) => {
          savePhoto(next);
          setJoined((prev) => (prev ? { ...prev, photo: next } : prev));
        }}
        onLeave={() => setJoined(null)}
        clock={<SgdClock placement="header" />}
      />
    );
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gray-1 px-5 py-10 text-gray-12">
      <div className="fixed top-4 right-4 z-20">
        <SgdClock placement="header" />
      </div>

      <section className="w-full max-w-md overflow-hidden rounded-3xl border border-gray-6 bg-gray-2 shadow-lg">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-3">
          <Image
            src="/brand/isla-solar-preview.png"
            alt="Vista previa de Isla Solar"
            fill
            sizes="(max-width: 768px) 100vw, 448px"
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <div className="absolute right-5 bottom-4 left-5 text-white">
            <p className="font-mono text-xs tracking-wider uppercase opacity-90">
              Mundo 3D
            </p>
            <h1
              className="text-3xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Isla Solar
            </h1>
          </div>
        </div>

        <form
          className="flex flex-col gap-4 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (!cleanName) return;
            try {
              localStorage.setItem(STORAGE_NAME_KEY, cleanName);
            } catch {
              // Ignore storage errors.
            }
            setJoined({
              id: getOrCreatePlayerId(),
              name: cleanName,
              photo: photoDataUrl || undefined,
            });
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="player-name"
              className="text-sm font-medium text-gray-12"
            >
              ¿Cómo se llama tu personaje?
            </label>
            <input
              id="player-name"
              type="text"
              autoFocus
              required
              maxLength={24}
              value={nameInput}
              onChange={(event) => setNameInput(event.target.value)}
              placeholder="Ej. Jesús"
              className="h-11 w-full rounded-xl border border-gray-6 bg-gray-1 px-3.5 text-base text-gray-12 placeholder:text-gray-11 focus:border-accent-9 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-gray-12">
              Foto para el casco{" "}
              <span className="font-normal text-gray-11">(opcional)</span>
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                setPhotoError("");
                try {
                  const compressed = await compressPhotoToDataUrl(file);
                  savePhoto(compressed);
                } catch {
                  setPhotoError("No se pudo leer esa imagen. Prueba con PNG o JPG.");
                }
              }}
            />
            <div className="flex items-center gap-3">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-6 bg-gray-1 text-gray-11">
                {photoDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoDataUrl}
                    alt="Vista previa de tu foto"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CameraIcon className="h-5 w-5" />
                )}
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-gray-6 bg-gray-1 px-3.5 text-sm font-medium text-gray-12 transition-colors hover:border-gray-8 hover:bg-gray-3"
                >
                  <CameraIcon className="icon" />
                  <span>{photoDataUrl ? "Cambiar foto" : "Subir foto"}</span>
                </button>
                {photoDataUrl ? (
                  <button
                    type="button"
                    onClick={() => savePhoto("")}
                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-transparent px-2.5 text-xs font-medium text-gray-11 hover:bg-gray-3 hover:text-gray-12"
                  >
                    <Cross2Icon className="icon" />
                    <span>Quitar</span>
                  </button>
                ) : null}
              </div>
            </div>
            {photoError ? (
              <p className="text-xs text-red-600">{photoError}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={!cleanName}
            className="h-11 w-full cursor-pointer rounded-full bg-accent-9 px-5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-10 disabled:pointer-events-none disabled:opacity-45"
          >
            Entrar a la isla
          </button>

          <p className="text-center text-xs text-gray-11">
            Arrastra para explorar, haz clic para caminar o sentarte y usa{" "}
            <kbd className="rounded border border-gray-6 bg-gray-1 px-1.5 py-0.5 font-mono text-[11px]">
              Espacio
            </kbd>{" "}
            para lanzar mandarinas.
          </p>
        </form>
      </section>
    </main>
  );
}
