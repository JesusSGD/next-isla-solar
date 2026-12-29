import {
  arrivals,
  DEFAULT_AVATAR,
  tossFrom,
  tossMs,
  pathTo,
  position,
  same,
  stepMs,
  type Player,
} from "./world";
import { validCommand } from "./commands";

type Listener = (data: string) => void;
type Member = {
  player: Player;
  listeners: Set<Listener>;
  last: number;
  spoke: number;
};

export class Office {
  private members = new Map<string, Member>();

  private publish(now: number) {
    const players = Array.from(this.members.values(), ({ player }) => {
      if (player.speech && player.speech.until <= now) delete player.speech;
      if (player.mandarin && now >= player.mandarin.started + tossMs)
        delete player.mandarin;
      return player;
    });
    const snapshot = JSON.stringify({ players, now });
    for (const member of this.members.values()) {
      for (const send of member.listeners) send(snapshot);
    }
  }

  join(id: string, name: string, send: Listener, now = Date.now()) {
    const tile =
      arrivals.find(
        (t) =>
          ![...this.members.values()].some((m) =>
            same(m.player.path.at(-1)!, t),
          ),
      ) ?? arrivals[0];
    const existing = this.members.get(id);
    const member: Member = existing ?? {
      player: {
        id,
        name,
        path: [tile],
        started: now,
        pose: "idle",
        posed: 0,
        shirt: this.members.size % 4,
        avatar: { ...DEFAULT_AVATAR },
        faceCode: "",
      },
      listeners: new Set(),
      last: -Infinity,
      spoke: -Infinity,
    };
    member.player.name = name;
    member.listeners.add(send);
    this.members.set(id, member);
    this.publish(now);
    return () => {
      if (!member.listeners.delete(send)) return;
      if (!member.listeners.size) {
        this.members.delete(id);
        this.publish(Date.now());
      }
    };
  }

  act(
    id: string,
    command: unknown,
    now = Date.now(),
    meta?: { name?: string; avatar?: Player["avatar"] },
  ) {
    let member = this.members.get(id);
    if (!member && meta?.name) {
      const tile = arrivals[0];
      member = {
        player: {
          id,
          name: meta.name,
          path: [tile],
          started: now,
          pose: "idle",
          posed: 0,
          shirt: this.members.size % 4,
          avatar: meta.avatar ?? { ...DEFAULT_AVATAR },
          faceCode: "",
        },
        listeners: new Set(),
        last: -Infinity,
        spoke: -Infinity,
      };
      this.members.set(id, member);
    }
    if (!member) return { error: "offline" as const };
    if (!validCommand(command)) return { error: "invalid" as const };
    if (!("message" in command)) {
      if (now - member.last < 85) return { error: "slow" as const };
      member.last = now;
    }
    const { player } = member;
    if ("move" in command) {
      const goal = command.move;
      if (
        [...this.members.values()].some(
          (m) => m !== member && same(m.player.path.at(-1)!, goal),
        )
      )
        return { error: "taken" as const };
      const { tile, next, index } = position(player, now);
      const path = pathTo(next ?? tile, goal);
      if (!path) return { error: "blocked" as const };
      player.path = next ? [tile, ...path] : path;
      player.started = next ? player.started + index * stepMs : now;
      player.pose = "idle";
    } else if ("mandarin" in command) {
      if (player.mandarin && now - player.mandarin.started < tossMs)
        return { error: "slow" as const };
      player.mandarin = tossFrom(player, now);
    } else if ("message" in command) {
      if (now - member.spoke < 1200) return { error: "slow" as const };
      const text = command.message.trim().replace(/\s+/g, " ");
      player.speech = {
        text,
        until: now + Math.min(12000, 5500 + text.length * 40),
      };
      member.spoke = now;
    } else if ("pose" in command) {
      player.pose = command.pose;
      player.posed = now;
    } else if ("shirt" in command) player.shirt = command.shirt;
    else if ("avatar" in command) player.avatar = command.avatar;
    else if ("photo" in command) {
      if (command.photo) player.photo = command.photo;
      else delete player.photo;
    }
    this.publish(now);
    const players = Array.from(this.members.values(), (m) => m.player);
    return { error: null, players, now };
  }
}
