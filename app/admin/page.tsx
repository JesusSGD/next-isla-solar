"use client";

import { ArrowLeftIcon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useEffect, useState } from "react";

type EntryItem = {
  value: string;
  kind: "email" | "domain";
  isAdmin: boolean;
};

export default function AdminUsersPage() {
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [entries, setEntries] = useState<EntryItem[]>([]);
  const [newEntry, setNewEntry] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadUsers() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users");
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      const data = (await res.json()) as {
        admin?: string;
        entries?: EntryItem[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "No se pudo cargar la lista.");
        return;
      }
      setForbidden(false);
      setAdminEmail(data.admin || "");
      setEntries(data.entries || []);
    } catch {
      setError("Error de red cargando usuarios.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newEntry.trim() || submitting) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entry: newEntry.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        entries?: EntryItem[];
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "No se pudo agregar.");
        return;
      }
      setEntries(data.entries || []);
      setNewEntry("");
      setNotice("Agregado a la lista blanca.");
    } catch {
      setError("Error de red al agregar.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemove(value: string) {
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entry: value }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        entries?: EntryItem[];
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "No se pudo eliminar.");
        return;
      }
      setEntries(data.entries || []);
      setNotice(`Eliminado: ${value}`);
    } catch {
      setError("Error de red al eliminar.");
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center bg-gray-1 px-4 py-10 text-gray-12">
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-gray-6 bg-gray-2 px-4 text-sm font-medium text-gray-12 transition-colors hover:bg-gray-3"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Volver a Isla Solar</span>
          </Link>
          {adminEmail && (
            <span className="rounded-full bg-accent-9/10 px-3 py-1 font-mono text-xs font-semibold text-accent-11">
              Admin · {adminEmail}
            </span>
          )}
        </div>

        <section className="overflow-hidden rounded-3xl border border-gray-6 bg-gray-2 p-6 shadow-lg sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-12">
            Gestión de usuarios autorizados
          </h1>
          <p className="mt-1 text-sm text-gray-11">
            Solo los correos o dominios en esta lista blanca pueden recibir
            código de 6 dígitos para entrar a Isla Solar.
          </p>

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-11">
              Cargando panel…
            </div>
          ) : forbidden ? (
            <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-700">
              Este panel es exclusivo para{" "}
              <strong className="font-mono">jesusgilberdugo@gmail.com</strong>.
              Inicia sesión primero en la pantalla principal con ese correo.
            </div>
          ) : (
            <>
              {/* Add new email or domain */}
              <form
                onSubmit={handleAdd}
                className="mt-6 flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="text"
                  value={newEntry}
                  onChange={(e) => setNewEntry(e.target.value)}
                  placeholder="Ej. nuevo@gmail.com o @iagencia.co"
                  className="h-11 flex-1 rounded-xl border border-gray-6 bg-gray-1 px-3.5 text-sm text-gray-12 placeholder:text-gray-11 focus:border-accent-9 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting || !newEntry.trim()}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-accent-9 px-5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-10 disabled:pointer-events-none disabled:opacity-45"
                >
                  <PlusIcon className="h-4 w-4" />
                  <span>{submitting ? "Agregando…" : "Agregar"}</span>
                </button>
              </form>

              {error && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-700"
                >
                  {error}
                </p>
              )}
              {notice && (
                <p
                  role="status"
                  className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-800"
                >
                  {notice}
                </p>
              )}

              {/* Authorized list */}
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wide text-gray-11 uppercase">
                  <span>Lista blanca activa</span>
                  <span>{entries.length} autorizados</span>
                </div>
                <ul className="divide-y divide-gray-6 overflow-hidden rounded-2xl border border-gray-6 bg-gray-1">
                  {entries.map((item) => (
                    <li
                      key={item.value}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="truncate font-mono text-xs sm:text-sm text-gray-12">
                          {item.value}
                        </span>
                        <span className="shrink-0 rounded-full bg-gray-3 px-2 py-0.5 text-[10px] font-semibold uppercase text-gray-11">
                          {item.kind === "domain" ? "Dominio" : "Correo"}
                        </span>
                        {item.isAdmin && (
                          <span className="shrink-0 rounded-full bg-accent-9 px-2 py-0.5 text-[10px] font-semibold uppercase text-accent-contrast">
                            Admin
                          </span>
                        )}
                      </div>

                      {!item.isAdmin && (
                        <button
                          type="button"
                          onClick={() => void handleRemove(item.value)}
                          title={`Eliminar ${item.value}`}
                          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-red-500/25 bg-red-500/5 px-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-500/15"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
