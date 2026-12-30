"use client";

import dynamic from "next/dynamic";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  Component,
  type ReactNode,
} from "react";
import {
  ArrowLeftIcon,
  BackpackIcon,
  EnterFullScreenIcon,
  PaperPlaneIcon,
  HandIcon,
  MinusIcon,
  PlusIcon,
  PersonIcon,
  MagicWandIcon,
} from "@radix-ui/react-icons";
import {
  SHOP_DOOR,
  isShopDoor,
  position,
  type Player,
} from "@/lib/office/world";
import { type Command } from "@/lib/office/commands";
import { DEFAULT_AVATAR, type AvatarConfig } from "@/lib/office/avatar";
import { Sky } from "./Sky";
import { useSgdClock } from "@/components/sgd/clock-controller";
import type { Snapshot } from "./Scene";
import styles from "./office.module.css";

const ShopScene = dynamic(
  () => import("./ShopScene").then((m) => m.ShopScene),
  { ssr: false },
);

const COPY: Record<string, string> = {
  title: "Isla Solar",
  back: "Editar avatar o nombre",
  hint: "Arrastra para explorar · Toca para caminar o entra a la Boutique",
  fit: "Ver toda la isla",
  shop: "Tienda de ropa",
  throw: "Lanzar mandarina (Espacio)",
  wave: "Saludar",
  dance: "Bailar",
  stop: "Parar",
  chat: "Escribe en la sala…",
  send: "Enviar",
  me: "Tú",
  mute: "Silenciar",
  unmute: "Escuchar",
  shirt: "Cambiar color del traje",
  photo: "Subir o cambiar foto del casco",
  photoError: "No se pudo cargar esa imagen.",
  connecting: "Conectando…",
  offline: "Conexión perdida. Vuelve a entrar.",
  slow: "Espera un momento antes de repetir.",
  taken: "Ese lugar está ocupado.",
  blocked: "Elige una casilla libre.",
  invalid: "Revisa el mensaje.",
  zoom: "Acercar",
  out: "Alejar",
  keys: "Usa las flechas para caminar y Espacio para lanzar una mandarina.",
  webgl: "Para entrar, activa WebGL 2 en tu navegador.",
};

const pillBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-gray-6 bg-gray-1/90 text-gray-12 shadow-sm backdrop-blur-md transition-colors hover:border-gray-8 hover:bg-gray-2 disabled:pointer-events-none disabled:opacity-45 cursor-pointer";
const iconPillBtn = `${pillBtn} h-9 w-9 shrink-0`;
const smPillBtn = `${pillBtn} h-9 px-3.5 text-sm font-medium whitespace-nowrap`;

function subscribeViewport(change: () => void) {
  const media = matchMedia("(max-width:760px)");
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

const Scene = dynamic(() => import("./Scene"), { ssr: false });

class SceneBoundary extends Component<{
  children: ReactNode;
  message: string;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div
        role="alert"
        className="flex h-full items-center justify-center p-6 text-center text-sm font-medium"
      >
        {this.props.message}
      </div>
    ) : (
      this.props.children
    );
  }
}

function Composer({
  send,
  disabled,
}: {
  send: (command: Command) => Promise<boolean>;
  disabled: boolean;
}) {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const text = value.trim();
  const invalid = !text || text.length > 180;

  return (
    <form
      className={styles.form}
      id="office-chat"
      onSubmit={async (event) => {
        event.preventDefault();
        if (disabled || invalid || sending) return;
        setSending(true);
        const ok = await send(
          text === "/hola"
            ? { pose: "wave" }
            : text === "/bailar"
              ? { pose: "dance" }
              : { message: text },
        );
        if (ok) setValue("");
        setSending(false);
      }}
    >
      <label htmlFor="office-chat-input" className="sr-only">
        {COPY.chat}
      </label>
      <input
        id="office-chat-input"
        type="text"
        className="h-9 min-w-0 flex-1 rounded-full border border-gray-6 bg-gray-2 px-3.5 text-sm text-gray-12 placeholder:text-gray-11 focus:border-accent-9 focus:outline-none"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={COPY.chat}
        maxLength={180}
        autoComplete="off"
        readOnly={sending}
      />
      <button
        type="submit"
        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent-9 text-accent-contrast transition-colors hover:bg-accent-10 disabled:pointer-events-none disabled:opacity-45"
        disabled={disabled || invalid || sending}
        aria-label={COPY.send}
      >
        <PaperPlaneIcon className="icon" />
      </button>
    </form>
  );
}

export function Office({
  playerId,
  playerName,
  initialAvatar,
  onAvatarChange,
  onLeave,
  clock,
}: {
  playerId: string;
  playerName: string;
  initialAvatar?: AvatarConfig;
  onAvatarChange?: (avatar: AvatarConfig) => void;
  onLeave?: () => void;
  clock?: ReactNode;
}) {
  const { phase } = useSgdClock();
  const [snapshot, setSnapshot] = useState<Snapshot>({
    players: [],
    offset: 0,
  });
  const [me, setMe] = useState("");
  const [status, setStatus] = useState("connecting");
  const [notice, setNotice] = useState("");
  const [muted, setMuted] = useState<string[]>([]);
  const [reduced, setReduced] = useState(false);
  const [inShop, setInShop] = useState(false);
  const [localAvatar, setLocalAvatar] = useState<AvatarConfig>(
    initialAvatar ?? DEFAULT_AVATAR,
  );
  const [peopleOpen, setPeopleOpen] = useState(false);
  const peopleRef = useRef<HTMLDivElement>(null);
  const initialAvatarSentRef = useRef(false);
  const shopCooldownUntilRef = useRef(0);

  const compact = useSyncExternalStore(
    subscribeViewport,
    () => matchMedia("(max-width:760px)").matches,
    () => false,
  );
  const [level, setZoom] = useState<number>();
  const zoom = level ?? (compact ? 1.75 : 1);
  const [reset, setReset] = useState(0);

  const labels = useRef(new Map<string, HTMLDivElement>());

  const player = snapshot.players.find((p) => p.id === me);
  const dancing = player?.pose === "dance";

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(motion.matches);
    change();
    motion.addEventListener("change", change);
    let active: EventSource | undefined;
    let pending: EventSource | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;
    initialAvatarSentRef.current = false;

    function connect() {
      if (disposed) return;
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = undefined;
      }
      const params = new URLSearchParams({
        id: playerId,
        name: playerName,
      });
      const source = new EventSource(`/api/office?${params.toString()}`);
      pending = source;
      source.addEventListener("identity", (event) => {
        active?.close();
        active = source;
        pending = undefined;
        setMe(JSON.parse(event.data));
        setStatus("");
      });
      source.addEventListener("renew", connect, { once: true });
      source.onmessage = (event) => {
        const { players, now }: { players: Player[]; now: number } = JSON.parse(
          event.data,
        );
        setSnapshot({ players, offset: now - Date.now() });
        setStatus("");
      };
      source.onerror = () => {
        if (disposed) return;
        source.close();
        if (active === source) active = undefined;
        if (pending === source) pending = undefined;
        // Keep last valid snapshot visible and auto-reconnect cleanly (important for serverless SSE)
        if (!retryTimer) {
          retryTimer = setTimeout(() => {
            retryTimer = undefined;
            connect();
          }, 1500);
        }
      };
    }

    connect();
    return () => {
      disposed = true;
      if (retryTimer) clearTimeout(retryTimer);
      active?.close();
      pending?.close();
      motion.removeEventListener("change", change);
    };
  }, [playerId, playerName]);

  useEffect(() => {
    if (!me || initialAvatarSentRef.current) return;
    initialAvatarSentRef.current = true;
    void fetch("/api/office", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: playerId,
        command: { avatar: localAvatar },
      }),
    });
  }, [me, localAvatar, playerId]);

  useEffect(() => {
    if (!peopleOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !peopleRef.current?.contains(event.target)
      ) {
        setPeopleOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [peopleOpen]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function send(command: Command) {
    if (!me && !player) return false;
    try {
      const res = await fetch("/api/office", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: playerId,
          name: playerName,
          avatar: localAvatar,
          command,
        }),
      });
      const data = (await res.json()) as {
        error?: string | null;
        players?: Player[];
        now?: number;
      };
      if (data.players && typeof data.now === "number") {
        setSnapshot({ players: data.players, offset: data.now - Date.now() });
        setStatus("");
      }
      const error = data.error ?? "";
      setNotice(error);
      return !error;
    } catch {
      setNotice("offline");
      return false;
    }
  }

  const throwMandarin = useEffectEvent(() => void send({ mandarin: true }));

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.code !== "Space" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          'input,textarea,select,button,a,[contenteditable],[role="dialog"],[role="menu"]',
        )
      )
        return;
      event.preventDefault();
      if (!event.repeat) throwMandarin();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function fit() {
    setZoom(1);
    setReset((n) => n + 1);
  }

  function handleUpdateClothing(
    patch: Partial<Pick<AvatarConfig, "top" | "bottom" | "shoes">>,
  ) {
    const next: AvatarConfig = { ...localAvatar, ...patch };
    setLocalAvatar(next);
    onAvatarChange?.(next);
    void send({ avatar: next });
  }

  function handleEnterShopAuto() {
    if (Date.now() < shopCooldownUntilRef.current) return;
    setInShop(true);
  }

  function handleWalkToShop() {
    if (!player) return;
    const pose = position(player, Date.now() + snapshot.offset);
    if (!pose.walking && isShopDoor(pose.tile)) {
      shopCooldownUntilRef.current = 0;
      setInShop(true);
      return;
    }
    void send({ move: SHOP_DOOR });
  }

  function handleExitShop() {
    // Prevent Scene remount from immediately re-triggering SHOP_DOOR before step-out completes
    shopCooldownUntilRef.current = Date.now() + 2500;
    setInShop(false);
    void send({ move: { x: SHOP_DOOR.x + 2, z: SHOP_DOOR.z } });
  }

  if (inShop) {
    return (
      <ShopScene
        avatar={localAvatar}
        onUpdateClothing={handleUpdateClothing}
        onExit={handleExitShop}
      />
    );
  }

  return (
    <section
      data-island-phase={phase}
      className={styles.room}
      aria-label={COPY.title}
    >
      <Sky />
      <div
        className={styles.viewport}
        tabIndex={0}
        role="application"
        aria-label={`${COPY.hint} ${COPY.keys}`}
        onKeyDown={(e) => {
          const steps: Record<string, number[]> = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
          };
          const step = steps[e.key];
          if (!player || !step) return;
          e.preventDefault();
          if (e.repeat) return;
          const { tile, next } = position(player, Date.now() + snapshot.offset);
          const origin = next ?? tile;
          void send({ move: { x: origin.x + step[0], z: origin.z + step[1] } });
        }}
      >
        <div className={styles.world}>
          <SceneBoundary message={COPY.webgl}>
            <Scene
              fallback={COPY.webgl}
              {...snapshot}
              phase={phase}
              me={me}
              reduced={reduced}
              labels={labels}
              move={(move) => void send({ move })}
              onEnterShop={handleEnterShopAuto}
              onWalkToShop={handleWalkToShop}
              zoom={zoom}
              reset={reset}
            />
          </SceneBoundary>
          {snapshot.players.map((p) => (
            <div
              key={p.id}
              className={styles.label}
              data-self={p.id === me}
              ref={(el) => {
                if (el) labels.current.set(p.id, el);
                else labels.current.delete(p.id);
              }}
            >
              {p.speech && !muted.includes(p.id) && (
                <span
                  key={p.speech.until}
                  className={styles.speech}
                  role="status"
                >
                  {p.speech.text}
                </span>
              )}
              <strong>{p.name}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.heading}>
        {onLeave ? (
          <button
            type="button"
            className={iconPillBtn}
            aria-label={COPY.back}
            title={COPY.back}
            onClick={onLeave}
          >
            <ArrowLeftIcon className="icon" />
          </button>
        ) : null}
        <div>
          <h1 className="text-lg leading-tight font-semibold">{COPY.title}</h1>
          <span className="text-sm max-md:hidden">{COPY.hint}</span>
        </div>
      </div>

      <div className={styles.people}>
        {clock}
        <div ref={peopleRef} className="relative">
          <button
            type="button"
            className={smPillBtn}
            aria-expanded={peopleOpen}
            onClick={() => setPeopleOpen((prev) => !prev)}
          >
            <PersonIcon className="icon" />
            <span>En la sala · {snapshot.players.length}</span>
          </button>
          {peopleOpen ? (
            <div className="absolute right-0 z-30 mt-2 min-w-52 rounded-2xl border border-gray-6 bg-gray-1 p-2 text-sm text-gray-12 shadow-xl">
              <ul className="flex max-h-60 flex-col gap-1 overflow-auto">
                {snapshot.players.map((p) => (
                  <li
                    className="flex items-center justify-between gap-3 rounded-lg px-2 py-1"
                    key={p.id}
                  >
                    <span className="truncate font-medium">{p.name}</span>
                    {p.id === me ? (
                      <span className="text-xs text-gray-11">{COPY.me}</span>
                    ) : (
                      <button
                        type="button"
                        className="cursor-pointer rounded-full border border-gray-6 bg-gray-2 px-2.5 py-0.5 text-xs text-gray-12 hover:bg-gray-3"
                        onClick={() =>
                          setMuted((m) =>
                            m.includes(p.id)
                              ? m.filter((id) => id !== p.id)
                              : [...m, p.id],
                          )
                        }
                      >
                        {muted.includes(p.id) ? COPY.unmute : COPY.mute}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <div className={styles.lens}>
        <button
          type="button"
          className={iconPillBtn}
          disabled={zoom >= 3}
          aria-label={COPY.zoom}
          title={COPY.zoom}
          onClick={() => setZoom(Math.min(3, zoom + 0.5))}
        >
          <PlusIcon className="icon" />
        </button>
        <button
          type="button"
          className={iconPillBtn}
          disabled={zoom <= 1}
          aria-label={COPY.out}
          title={COPY.out}
          onClick={() => (zoom <= 1.5 ? fit() : setZoom(zoom - 0.5))}
        >
          <MinusIcon className="icon" />
        </button>
        <button
          type="button"
          className={iconPillBtn}
          title={COPY.fit}
          aria-label={COPY.fit}
          onClick={fit}
        >
          <EnterFullScreenIcon className="icon" />
        </button>
      </div>

      <div className={styles.footer}>
        {(status || notice) && (
          <div className={styles.notice} role="status">
            {COPY[status || notice] ?? (status || notice)}
          </div>
        )}
        <div className={styles.dock}>
          <div className={styles.actions}>
            <button
              type="button"
              className={smPillBtn}
              title={COPY.shop}
              disabled={!player}
              onClick={handleWalkToShop}
            >
              <BackpackIcon className="icon" />
              <span>{COPY.shop}</span>
            </button>
            <button
              type="button"
              className={iconPillBtn}
              title={COPY.throw}
              aria-label={COPY.throw}
              aria-keyshortcuts="Space"
              disabled={!player}
              onClick={() => send({ mandarin: true })}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 22 22"
                className="icon"
                shapeRendering="crispEdges"
              >
                <path
                  fill="var(--mandarin-peel)"
                  d="M4 7h14v2h2v8h-2v2h-3v2H7v-2H4v-2H2V9h2Z"
                />
                <path fill="var(--mandarin)" d="M4 7h14v10h-3v2H7v-2H4Z" />
                <path fill="var(--mandarin-light)" d="M5 10h2V9h3v2H7v3H5Z" />
                <path
                  fill="var(--success-contrast)"
                  d="M10 8V4H7V2h4v3h2V3h2V1h5v3h-2v2h-5v2Z"
                />
              </svg>
            </button>
            <button
              type="button"
              className={smPillBtn}
              disabled={!player}
              onClick={() => send({ pose: "wave" })}
            >
              <HandIcon className="icon" />
              <span>{COPY.wave}</span>
            </button>
            <button
              type="button"
              className={smPillBtn}
              disabled={!player}
              aria-pressed={dancing}
              onClick={() => send({ pose: dancing ? "idle" : "dance" })}
            >
              <MagicWandIcon className="icon" />
              <span>{dancing ? COPY.stop : COPY.dance}</span>
            </button>
          </div>
          <Composer send={send} disabled={!player} />
        </div>
      </div>
    </section>
  );
}
