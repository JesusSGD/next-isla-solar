export type EyeStyleId = "classic" | "happy" | "sleepy" | "sparkle" | "glasses";

export type HairStyleId =
  | "bald"
  | "short"
  | "side"
  | "curly"
  | "bob"
  | "long"
  | "bun";

export type OutfitGender = "hombre" | "mujer";

export type OutfitId =
  | "m-street"
  | "m-casual"
  | "m-formal"
  | "m-summer"
  | "f-chic"
  | "f-street"
  | "f-summer"
  | "f-cozy";

export type AvatarConfig = {
  skin: string;
  eyes: EyeStyleId;
  hairStyle: HairStyleId;
  hairColor: string;
  outfit: OutfitId;
};

export type SkinTone = {
  id: string;
  name: string;
  hex: string;
};

export const SKIN_TONES: SkinTone[] = [
  { id: "porcelain", name: "Porcelana", hex: "#fce1cc" },
  { id: "light", name: "Claro", hex: "#f3c8a1" },
  { id: "warm", name: "Cálido", hex: "#e2ab7e" },
  { id: "tan", name: "Trigueño", hex: "#c68652" },
  { id: "cinnamon", name: "Canela", hex: "#9a5e36" },
  { id: "deep", name: "Oscuro", hex: "#683d25" },
];

export const EYE_STYLES: { id: EyeStyleId; name: string }[] = [
  { id: "classic", name: "Clásicos" },
  { id: "happy", name: "Alegres" },
  { id: "sleepy", name: "Relajados" },
  { id: "sparkle", name: "Brillantes" },
  { id: "glasses", name: "Con gafas" },
];

export const HAIR_STYLES: { id: HairStyleId; name: string }[] = [
  { id: "short", name: "Corto" },
  { id: "side", name: "Flequillo" },
  { id: "curly", name: "Rizado" },
  { id: "bob", name: "Media melena" },
  { id: "long", name: "Largo" },
  { id: "bun", name: "Moño alto" },
  { id: "bald", name: "Sin cabello" },
];

export const HAIR_COLORS: { id: string; name: string; hex: string }[] = [
  { id: "black", name: "Negro", hex: "#211e28" },
  { id: "espresso", name: "Castaño oscuro", hex: "#4d3020" },
  { id: "chestnut", name: "Castaño claro", hex: "#8e5b37" },
  { id: "blonde", name: "Rubio", hex: "#e1b458" },
  { id: "ginger", name: "Pelirrojo", hex: "#b94c2c" },
  { id: "pink", name: "Rosa pastel", hex: "#e489a8" },
  { id: "blue", name: "Azul", hex: "#3e76cc" },
];

export type OutfitSpec = {
  id: OutfitId;
  name: string;
  gender: OutfitGender;
  description: string;
  topStyle:
    | "hoodie"
    | "overshirt"
    | "blazer"
    | "shirt"
    | "blouse"
    | "jacket"
    | "dress"
    | "sweater";
  bottomStyle: "pants" | "shorts" | "skirt" | "dress";
  topColor: string;
  accentColor: string;
  bottomColor: string;
  shoeColor: string;
  shortSleeves?: boolean;
};

export const OUTFITS: OutfitSpec[] = [
  // 4 estilos de Hombre
  {
    id: "m-street",
    name: "Urbano",
    gender: "hombre",
    description: "Hoodie azul marino, jeans oscuros y tenis blancos",
    topStyle: "hoodie",
    bottomStyle: "pants",
    topColor: "#2c3e73",
    accentColor: "#f2f4f8",
    bottomColor: "#252a38",
    shoeColor: "#f7f7f7",
  },
  {
    id: "m-casual",
    name: "Casual Solar",
    gender: "hombre",
    description: "Sobrecamisa verde oliva, camiseta blanca y chinos beige",
    topStyle: "overshirt",
    bottomStyle: "pants",
    topColor: "#4f7254",
    accentColor: "#fffaf0",
    bottomColor: "#c8a97e",
    shoeColor: "#f3ebd9",
  },
  {
    id: "m-formal",
    name: "Elegante",
    gender: "hombre",
    description: "Blazer carbón, camisa celeste y pantalón de vestir",
    topStyle: "blazer",
    bottomStyle: "pants",
    topColor: "#2b2d3a",
    accentColor: "#a8d4f0",
    bottomColor: "#1f202a",
    shoeColor: "#5a3926",
  },
  {
    id: "m-summer",
    name: "Playero",
    gender: "hombre",
    description: "Camisa coral manga corta, bermudas celestes y tenis crema",
    topStyle: "shirt",
    bottomStyle: "shorts",
    topColor: "#e86a53",
    accentColor: "#ffe4a8",
    bottomColor: "#6da5c9",
    shoeColor: "#f7f1e1",
    shortSleeves: true,
  },

  // 4 estilos de Mujer
  {
    id: "f-chic",
    name: "Chic Pastel",
    gender: "mujer",
    description: "Blusa lavanda, falda plisada crema y zapatos blancos",
    topStyle: "blouse",
    bottomStyle: "skirt",
    topColor: "#a58ad9",
    accentColor: "#fff7e8",
    bottomColor: "#f6efe2",
    shoeColor: "#ffffff",
    shortSleeves: true,
  },
  {
    id: "f-street",
    name: "Streetwear",
    gender: "mujer",
    description: "Chaqueta corta negra, top rosa y jeans claros",
    topStyle: "jacket",
    bottomStyle: "pants",
    topColor: "#272530",
    accentColor: "#f08cb0",
    bottomColor: "#78a2cc",
    shoeColor: "#ffffff",
  },
  {
    id: "f-summer",
    name: "Vestido Solar",
    gender: "mujer",
    description: "Vestido veraniego amarillo sol con cinturón dorado",
    topStyle: "dress",
    bottomStyle: "dress",
    topColor: "#f6bd54",
    accentColor: "#d97b38",
    bottomColor: "#f6bd54",
    shoeColor: "#e6c387",
    shortSleeves: true,
  },
  {
    id: "f-cozy",
    name: "Cozy Café",
    gender: "mujer",
    description: "Suéter terracota, falda café oscuro y botines miel",
    topStyle: "sweater",
    bottomStyle: "skirt",
    topColor: "#c8674b",
    accentColor: "#f5dec9",
    bottomColor: "#4a332a",
    shoeColor: "#9c6239",
  },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: SKIN_TONES[1].hex,
  eyes: "classic",
  hairStyle: "short",
  hairColor: HAIR_COLORS[1].hex,
  outfit: "m-street",
};

const VALID_SKINS = new Set(SKIN_TONES.map((s) => s.hex));
const VALID_EYES = new Set<string>(EYE_STYLES.map((e) => e.id));
const VALID_HAIR_STYLES = new Set<string>(HAIR_STYLES.map((h) => h.id));
const VALID_HAIR_COLORS = new Set(HAIR_COLORS.map((c) => c.hex));
const VALID_OUTFITS = new Set<string>(OUTFITS.map((o) => o.id));

export function getOutfit(id: OutfitId): OutfitSpec {
  return OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];
}

export function validAvatar(input: unknown): input is AvatarConfig {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const r = input as Record<string, unknown>;
  return (
    typeof r.skin === "string" &&
    VALID_SKINS.has(r.skin) &&
    typeof r.eyes === "string" &&
    VALID_EYES.has(r.eyes) &&
    typeof r.hairStyle === "string" &&
    VALID_HAIR_STYLES.has(r.hairStyle) &&
    typeof r.hairColor === "string" &&
    VALID_HAIR_COLORS.has(r.hairColor) &&
    typeof r.outfit === "string" &&
    VALID_OUTFITS.has(r.outfit)
  );
}

export function sanitizeAvatar(input: unknown): AvatarConfig {
  if (!input || typeof input !== "object") return { ...DEFAULT_AVATAR };
  const r = input as Record<string, unknown>;
  return {
    skin:
      typeof r.skin === "string" && VALID_SKINS.has(r.skin)
        ? r.skin
        : DEFAULT_AVATAR.skin,
    eyes:
      typeof r.eyes === "string" && VALID_EYES.has(r.eyes)
        ? (r.eyes as EyeStyleId)
        : DEFAULT_AVATAR.eyes,
    hairStyle:
      typeof r.hairStyle === "string" && VALID_HAIR_STYLES.has(r.hairStyle)
        ? (r.hairStyle as HairStyleId)
        : DEFAULT_AVATAR.hairStyle,
    hairColor:
      typeof r.hairColor === "string" && VALID_HAIR_COLORS.has(r.hairColor)
        ? r.hairColor
        : DEFAULT_AVATAR.hairColor,
    outfit:
      typeof r.outfit === "string" && VALID_OUTFITS.has(r.outfit)
        ? (r.outfit as OutfitId)
        : DEFAULT_AVATAR.outfit,
  };
}
