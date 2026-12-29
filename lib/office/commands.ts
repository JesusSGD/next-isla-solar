import { side, type Tile } from "./world";
import { validAvatar, type AvatarConfig } from "./avatar";

export type Command =
  | { move: Tile }
  | { mandarin: true }
  | { message: string }
  | { pose: "wave" | "dance" | "idle" }
  | { shirt: number }
  | { avatar: AvatarConfig }
  | { photo: string };

function isCoord(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < side
  );
}

export function validCommand(input: unknown): input is Command {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const record = input as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length !== 1) return false;

  if ("message" in record) {
    return (
      typeof record.message === "string" &&
      record.message.length <= 180 &&
      /\S/.test(record.message)
    );
  }
  if ("move" in record) {
    const move = record.move;
    if (!move || typeof move !== "object" || Array.isArray(move)) return false;
    const m = move as Record<string, unknown>;
    return (
      Object.keys(m).length === 2 && isCoord(m.x) && isCoord(m.z)
    );
  }
  if ("mandarin" in record) {
    return record.mandarin === true;
  }
  if ("pose" in record) {
    return (
      record.pose === "wave" ||
      record.pose === "dance" ||
      record.pose === "idle"
    );
  }
  if ("shirt" in record) {
    return (
      typeof record.shirt === "number" &&
      Number.isInteger(record.shirt) &&
      record.shirt >= 0 &&
      record.shirt <= 3
    );
  }
  if ("avatar" in record) {
    return validAvatar(record.avatar);
  }
  if ("photo" in record) {
    return (
      typeof record.photo === "string" &&
      record.photo.length <= 65000 &&
      (record.photo === "" ||
        /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(
          record.photo,
        ))
    );
  }
  return false;
}
