import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const ADMIN_EMAIL = "jesusgilberdugo@gmail.com";
export const SESSION_COOKIE = "isla_solar_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 90; // 90 days (keeps users signed in to save daily email quota)
const OTP_COOLDOWN_MS = 60 * 1000; // 60s anti-spam cooldown per email

export function isAdminEmail(email: string | null | undefined): boolean {
  return normalizeEmail(email) === ADMIN_EMAIL;
}

export function normalizeEmail(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().toLowerCase();
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export const DEFAULT_ALLOWED_EMAILS: readonly string[] = [
  "luisa.agudelo@iagencia.co",
  "iagencia.brayhan@gmail.com",
  "iagencia.shailethg@gmail.com",
  "iagency.juanitaecheverry@gmail.com",
  "iagencia.sofiac@gmail.com",
  "iagencia.manuelal@gmail.com",
  "jesusgilberdugo@gmail.com",
];

const ALLOWLIST_FILE = path.join(process.cwd(), "data", "allowed-emails.json");

declare global {
  var islaSolarAllowedList: string[] | undefined;
}

export function normalizeAllowEntry(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().toLowerCase();
}

export function isValidAllowEntry(entry: string): boolean {
  if (!entry || entry.length > 254) return false;
  if (entry.startsWith("@")) {
    return /^@[a-z0-9.-]+\.[a-z]{2,}$/i.test(entry);
  }
  return isValidEmailFormat(entry);
}

function loadInitialAllowlist(): string[] {
  try {
    if (fs.existsSync(ALLOWLIST_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ALLOWLIST_FILE, "utf8"));
      if (Array.isArray(parsed)) {
        const clean = parsed
          .map(normalizeAllowEntry)
          .filter(isValidAllowEntry);
        if (!clean.includes(ADMIN_EMAIL)) clean.push(ADMIN_EMAIL);
        return Array.from(new Set(clean));
      }
    }
  } catch {
    // Ignore read errors on read-only serverless filesystems.
  }

  const raw = process.env.ALLOWED_EMAILS?.trim();
  const base = raw
    ? raw
        .split(/[,;\s]+/)
        .map(normalizeAllowEntry)
        .filter(isValidAllowEntry)
    : [...DEFAULT_ALLOWED_EMAILS];
  if (!base.includes(ADMIN_EMAIL)) base.push(ADMIN_EMAIL);
  return Array.from(new Set(base));
}

function persistAllowlist(list: string[]): boolean {
  try {
    fs.mkdirSync(path.dirname(ALLOWLIST_FILE), { recursive: true });
    fs.writeFileSync(ALLOWLIST_FILE, JSON.stringify(list, null, 2), "utf8");
    return true;
  } catch {
    // Read-only serverless filesystem: remains in memory for this instance.
    return false;
  }
}

export function getAllowedEntries(): string[] {
  if (!globalThis.islaSolarAllowedList) {
    globalThis.islaSolarAllowedList = loadInitialAllowlist();
  }
  return [...globalThis.islaSolarAllowedList];
}

export function addAllowedEntry(raw: string): {
  ok: boolean;
  error?: string;
  entries: string[];
  persistedToFile?: boolean;
} {
  const entry = normalizeAllowEntry(raw);
  if (!isValidAllowEntry(entry)) {
    return {
      ok: false,
      error: "Ingresa un correo válido (ej. usuario@gmail.com) o dominio (ej. @iagencia.co).",
      entries: getAllowedEntries(),
    };
  }
  const current = getAllowedEntries();
  if (current.includes(entry)) {
    return {
      ok: false,
      error: "Ese correo o dominio ya está en la lista.",
      entries: current,
    };
  }
  const next = [...current, entry];
  globalThis.islaSolarAllowedList = next;
  const persistedToFile = persistAllowlist(next);
  return { ok: true, entries: next, persistedToFile };
}

export function removeAllowedEntry(raw: string): {
  ok: boolean;
  error?: string;
  entries: string[];
  persistedToFile?: boolean;
} {
  const entry = normalizeAllowEntry(raw);
  if (entry === ADMIN_EMAIL) {
    return {
      ok: false,
      error: "No puedes eliminar el correo administrador.",
      entries: getAllowedEntries(),
    };
  }
  const current = getAllowedEntries();
  const next = current.filter((e) => e !== entry);
  globalThis.islaSolarAllowedList = next;
  const persistedToFile = persistAllowlist(next);
  return { ok: true, entries: next, persistedToFile };
}

/**
 * Checks if an email is authorized against the active allowlist.
 */
export function isEmailAllowed(email: string): boolean {
  const clean = normalizeEmail(email);
  const domain = clean.split("@")[1] ?? "";
  const entries = getAllowedEntries();

  for (const entry of entries) {
    if (entry.startsWith("@")) {
      if (domain === entry.slice(1)) return true;
    } else if (entry.includes("@")) {
      if (clean === entry) return true;
    } else {
      if (domain === entry) return true;
    }
  }
  return false;
}

function getSigningSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ||
    "isla-solar-dev-session-secret"
  );
}

export function signSessionToken(email: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC;
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): {
  email: string;
} | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { email?: unknown; exp?: unknown };
    if (
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function sessionCookieHeader(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SEC}${secure}`;
}

export function clearSessionCookieHeader(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export function readCookie(
  cookieHeader: string | null,
  name: string,
): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return undefined;
}

export function getAmplifyBackendConfig(): {
  url: string;
  publishableKey?: string;
} | null {
  const url =
    process.env.AMPLIFY_BACKEND_URL ||
    process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL ||
    "";
  if (!url.trim()) return null;
  return {
    url: url.trim().replace(/\/+$/, ""),
    publishableKey:
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY ||
      undefined,
  };
}

// Local development in-memory OTP store (used only when AMPLIFY_BACKEND_URL is not configured)
type DevOtpEntry = { code: string; expiresAt: number };

declare global {
  var islaSolarDevOtps: Map<string, DevOtpEntry> | undefined;
  var islaSolarOtpCooldowns: Map<string, number> | undefined;
}

export function checkOtpCooldown(email: string): number {
  if (!globalThis.islaSolarOtpCooldowns) {
    globalThis.islaSolarOtpCooldowns = new Map();
  }
  const last = globalThis.islaSolarOtpCooldowns.get(email) ?? 0;
  const remaining = OTP_COOLDOWN_MS - (Date.now() - last);
  if (remaining > 0) return Math.ceil(remaining / 1000);
  globalThis.islaSolarOtpCooldowns.set(email, Date.now());
  return 0;
}

function devOtpMap(): Map<string, DevOtpEntry> {
  if (!globalThis.islaSolarDevOtps) {
    globalThis.islaSolarDevOtps = new Map();
  }
  return globalThis.islaSolarDevOtps;
}

export function createDevOtp(email: string): string {
  const code = String(crypto.randomInt(100000, 1000000));
  devOtpMap().set(email, { code, expiresAt: Date.now() + 5 * 60 * 1000 });
  return code;
}

export function verifyDevOtp(email: string, code: string): boolean {
  const map = devOtpMap();
  const entry = map.get(email);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    map.delete(email);
    return false;
  }
  if (entry.code !== code) return false;
  map.delete(email);
  return true;
}
