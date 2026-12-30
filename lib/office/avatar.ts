export type EyeStyleId = "classic" | "happy" | "sleepy" | "sparkle" | "glasses";

export type HairStyleId =
  | "bald"
  | "short"
  | "side"
  | "curly"
  | "bob"
  | "long"
  | "bun";

export type TopStyle =
  | "hoodie"
  | "overshirt"
  | "blazer"
  | "shirt"
  | "blouse"
  | "jacket"
  | "dress"
  | "sweater"
  | "varsity"
  | "striped";

export type TopId =
  | "hoodie-navy"
  | "overshirt-olive"
  | "blazer-charcoal"
  | "shirt-coral"
  | "blouse-lavender"
  | "jacket-black"
  | "dress-solar"
  | "sweater-terracotta"
  | "varsity-red"
  | "tee-striped"
  | "hoodie-mint"
  | "jacket-denim";

export type BottomStyle = "pants" | "shorts" | "skirt" | "cargo" | "joggers";

export type BottomId =
  | "jeans-dark"
  | "chinos-beige"
  | "slacks-charcoal"
  | "shorts-sky"
  | "skirt-cream"
  | "jeans-light"
  | "skirt-coffee"
  | "cargo-olive"
  | "joggers-black"
  | "shorts-denim"
  | "skirt-coral";

export type ShoeStyle = "sneaker" | "boot" | "loafer" | "sandal";

export type ShoeId =
  | "sneakers-white"
  | "sneakers-cream"
  | "loafers-brown"
  | "boots-honey"
  | "sandals-gold"
  | "sneakers-black"
  | "sneakers-coral"
  | "sneakers-blue"
  | "boots-black";

export type AvatarConfig = {
  skin: string;
  eyes: EyeStyleId;
  hairStyle: HairStyleId;
  hairColor: string;
  top: TopId;
  bottom: BottomId;
  shoes: ShoeId;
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

export type TopSpec = {
  id: TopId;
  name: string;
  description: string;
  style: TopStyle;
  color: string;
  accentColor: string;
  sleeveColor?: string;
  shortSleeves?: boolean;
};

export type BottomSpec = {
  id: BottomId;
  name: string;
  description: string;
  style: BottomStyle;
  color: string;
  accentColor?: string;
};

export type ShoeSpec = {
  id: ShoeId;
  name: string;
  description: string;
  style: ShoeStyle;
  color: string;
  soleColor?: string;
};

export const TOPS: TopSpec[] = [
  {
    id: "hoodie-navy",
    name: "Hoodie Urbano",
    description: "Sudadera azul marino con capucha y cordones blancos",
    style: "hoodie",
    color: "#2c3e73",
    accentColor: "#f2f4f8",
  },
  {
    id: "overshirt-olive",
    name: "Sobrecamisa Solar",
    description: "Sobrecamisa verde oliva sobre camiseta blanca",
    style: "overshirt",
    color: "#4f7254",
    accentColor: "#fffaf0",
  },
  {
    id: "blazer-charcoal",
    name: "Blazer Elegante",
    description: "Blazer carbón formal con camisa celeste",
    style: "blazer",
    color: "#2b2d3a",
    accentColor: "#a8d4f0",
  },
  {
    id: "shirt-coral",
    name: "Camisa Playera",
    description: "Camisa coral de manga corta con cuello crema",
    style: "shirt",
    color: "#e86a53",
    accentColor: "#ffe4a8",
    shortSleeves: true,
  },
  {
    id: "blouse-lavender",
    name: "Blusa Chic",
    description: "Blusa lavanda pastel de manga corta",
    style: "blouse",
    color: "#a58ad9",
    accentColor: "#fff7e8",
    shortSleeves: true,
  },
  {
    id: "jacket-black",
    name: "Chaqueta Street",
    description: "Chaqueta corta negra con top rosa",
    style: "jacket",
    color: "#272530",
    accentColor: "#f08cb0",
  },
  {
    id: "dress-solar",
    name: "Vestido Solar",
    description: "Vestido veraniego amarillo sol con cinturón dorado",
    style: "dress",
    color: "#f6bd54",
    accentColor: "#d97b38",
    shortSleeves: true,
  },
  {
    id: "sweater-terracotta",
    name: "Suéter Cozy",
    description: "Suéter terracota cálido con cuello crema",
    style: "sweater",
    color: "#c8674b",
    accentColor: "#f5dec9",
  },
  {
    id: "varsity-red",
    name: "Chaqueta Varsity",
    description: "Chaqueta universitaria roja con mangas crema",
    style: "varsity",
    color: "#b8333a",
    accentColor: "#f7efe1",
    sleeveColor: "#f7efe1",
  },
  {
    id: "tee-striped",
    name: "Camiseta Marinera",
    description: "Camiseta blanca de manga corta con franjas celestes",
    style: "striped",
    color: "#f8fafc",
    accentColor: "#2f6fb0",
    shortSleeves: true,
  },
  {
    id: "hoodie-mint",
    name: "Hoodie Menta",
    description: "Sudadera verde menta pastel con capucha",
    style: "hoodie",
    color: "#7ecab5",
    accentColor: "#1f2a38",
  },
  {
    id: "jacket-denim",
    name: "Chaqueta Denim",
    description: "Chaqueta de mezclilla clásica con camiseta blanca",
    style: "jacket",
    color: "#4a76a8",
    accentColor: "#ffffff",
  },
];

export const BOTTOMS: BottomSpec[] = [
  {
    id: "jeans-dark",
    name: "Jeans Oscuros",
    description: "Denim azul noche de corte recto",
    style: "pants",
    color: "#252a38",
  },
  {
    id: "chinos-beige",
    name: "Chinos Beige",
    description: "Pantalón casual en tono arena",
    style: "pants",
    color: "#c8a97e",
  },
  {
    id: "slacks-charcoal",
    name: "Pantalón de Vestir",
    description: "Pantalón formal negro carbón",
    style: "pants",
    color: "#1f202a",
  },
  {
    id: "jeans-light",
    name: "Jeans Claros",
    description: "Denim azul lavado estilo streetwear",
    style: "pants",
    color: "#78a2cc",
  },
  {
    id: "cargo-olive",
    name: "Pantalón Cargo",
    description: "Verde oliva con bolsillos laterales",
    style: "cargo",
    color: "#4e5d45",
    accentColor: "#3c4935",
  },
  {
    id: "joggers-black",
    name: "Joggers Deportivos",
    description: "Pantalón deportivo negro con franja lateral blanca",
    style: "joggers",
    color: "#1c1e26",
    accentColor: "#f8fafc",
  },
  {
    id: "shorts-sky",
    name: "Bermudas Celestes",
    description: "Shorts veraniegos en tono azul cielo",
    style: "shorts",
    color: "#6da5c9",
  },
  {
    id: "shorts-denim",
    name: "Shorts Denim",
    description: "Shorts clásicos de mezclilla azul",
    style: "shorts",
    color: "#4c739e",
  },
  {
    id: "skirt-cream",
    name: "Falda Plisada Crema",
    description: "Falda acampanada crema con cintura marcada",
    style: "skirt",
    color: "#f6efe2",
    accentColor: "#d9c8ab",
  },
  {
    id: "skirt-coffee",
    name: "Falda Café",
    description: "Falda acampanada en tono café oscuro",
    style: "skirt",
    color: "#4a332a",
    accentColor: "#8c6148",
  },
  {
    id: "skirt-coral",
    name: "Falda Coral",
    description: "Falda veraniega coral con cinturón crema",
    style: "skirt",
    color: "#e67060",
    accentColor: "#fff2d9",
  },
];

export const SHOES: ShoeSpec[] = [
  {
    id: "sneakers-white",
    name: "Tenis Blancos",
    description: "Clásicos blancos que combinan con todo",
    style: "sneaker",
    color: "#f7f7f7",
    soleColor: "#e2e6ee",
  },
  {
    id: "sneakers-black",
    name: "Tenis Negros",
    description: "Urbanos negros con suela blanca contrastante",
    style: "sneaker",
    color: "#1d1f28",
    soleColor: "#f8fafc",
  },
  {
    id: "sneakers-cream",
    name: "Tenis Crema",
    description: "Tenis casuales en tono arena suave",
    style: "sneaker",
    color: "#f3ebd9",
    soleColor: "#e5d9c3",
  },
  {
    id: "sneakers-coral",
    name: "Tenis Coral",
    description: "Deportivos coral vibrante con suela blanca",
    style: "sneaker",
    color: "#e85d4a",
    soleColor: "#ffffff",
  },
  {
    id: "sneakers-blue",
    name: "Tenis Azul Eléctrico",
    description: "Deportivos azul intenso con suela blanca",
    style: "sneaker",
    color: "#2563eb",
    soleColor: "#ffffff",
  },
  {
    id: "loafers-brown",
    name: "Mocasines Cuero",
    description: "Zapatos formales de cuero café oscuro",
    style: "loafer",
    color: "#5a3926",
    soleColor: "#332016",
  },
  {
    id: "boots-honey",
    name: "Botines Miel",
    description: "Botines de caña alta en tono caramelo",
    style: "boot",
    color: "#9c6239",
    soleColor: "#4a2e1b",
  },
  {
    id: "boots-black",
    name: "Botas Negras",
    description: "Botas urbanas negras de suela gruesa",
    style: "boot",
    color: "#181920",
    soleColor: "#2d303c",
  },
  {
    id: "sandals-gold",
    name: "Sandalias Doradas",
    description: "Sandalias veraniegas en tono arena dorada",
    style: "sandal",
    color: "#e6c387",
    soleColor: "#b88e52",
  },
];

export type StarterPreset = {
  id: string;
  label: string;
  top: TopId;
  bottom: BottomId;
  shoes: ShoeId;
};

export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: "urbano",
    label: "Urbano",
    top: "hoodie-navy",
    bottom: "jeans-dark",
    shoes: "sneakers-white",
  },
  {
    id: "chic",
    label: "Chic Pastel",
    top: "blouse-lavender",
    bottom: "skirt-cream",
    shoes: "sneakers-white",
  },
  {
    id: "varsity",
    label: "Varsity",
    top: "varsity-red",
    bottom: "joggers-black",
    shoes: "sneakers-black",
  },
];

const LEGACY_OUTFIT_MAP: Record<
  string,
  { top: TopId; bottom: BottomId; shoes: ShoeId }
> = {
  "m-street": {
    top: "hoodie-navy",
    bottom: "jeans-dark",
    shoes: "sneakers-white",
  },
  "m-casual": {
    top: "overshirt-olive",
    bottom: "chinos-beige",
    shoes: "sneakers-cream",
  },
  "m-formal": {
    top: "blazer-charcoal",
    bottom: "slacks-charcoal",
    shoes: "loafers-brown",
  },
  "m-summer": {
    top: "shirt-coral",
    bottom: "shorts-sky",
    shoes: "sneakers-cream",
  },
  "f-chic": {
    top: "blouse-lavender",
    bottom: "skirt-cream",
    shoes: "sneakers-white",
  },
  "f-street": {
    top: "jacket-black",
    bottom: "jeans-light",
    shoes: "sneakers-white",
  },
  "f-summer": {
    top: "dress-solar",
    bottom: "skirt-cream",
    shoes: "sandals-gold",
  },
  "f-cozy": {
    top: "sweater-terracotta",
    bottom: "skirt-coffee",
    shoes: "boots-honey",
  },
};

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: SKIN_TONES[1].hex,
  eyes: "classic",
  hairStyle: "short",
  hairColor: HAIR_COLORS[1].hex,
  top: "hoodie-navy",
  bottom: "jeans-dark",
  shoes: "sneakers-white",
};

const VALID_SKINS = new Set(SKIN_TONES.map((s) => s.hex));
const VALID_EYES = new Set<string>(EYE_STYLES.map((e) => e.id));
const VALID_HAIR_STYLES = new Set<string>(HAIR_STYLES.map((h) => h.id));
const VALID_HAIR_COLORS = new Set(HAIR_COLORS.map((c) => c.hex));
const VALID_TOPS = new Set<string>(TOPS.map((t) => t.id));
const VALID_BOTTOMS = new Set<string>(BOTTOMS.map((b) => b.id));
const VALID_SHOES = new Set<string>(SHOES.map((s) => s.id));

export function getTop(id: TopId): TopSpec {
  return TOPS.find((t) => t.id === id) ?? TOPS[0];
}

export function getBottom(id: BottomId): BottomSpec {
  return BOTTOMS.find((b) => b.id === id) ?? BOTTOMS[0];
}

export function getShoes(id: ShoeId): ShoeSpec {
  return SHOES.find((s) => s.id === id) ?? SHOES[0];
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
    typeof r.top === "string" &&
    VALID_TOPS.has(r.top) &&
    typeof r.bottom === "string" &&
    VALID_BOTTOMS.has(r.bottom) &&
    typeof r.shoes === "string" &&
    VALID_SHOES.has(r.shoes)
  );
}

export function sanitizeAvatar(input: unknown): AvatarConfig {
  if (!input || typeof input !== "object") return { ...DEFAULT_AVATAR };
  const r = input as Record<string, unknown>;
  const legacy =
    typeof r.outfit === "string" ? LEGACY_OUTFIT_MAP[r.outfit] : undefined;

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
    top:
      typeof r.top === "string" && VALID_TOPS.has(r.top)
        ? (r.top as TopId)
        : (legacy?.top ?? DEFAULT_AVATAR.top),
    bottom:
      typeof r.bottom === "string" && VALID_BOTTOMS.has(r.bottom)
        ? (r.bottom as BottomId)
        : (legacy?.bottom ?? DEFAULT_AVATAR.bottom),
    shoes:
      typeof r.shoes === "string" && VALID_SHOES.has(r.shoes)
        ? (r.shoes as ShoeId)
        : (legacy?.shoes ?? DEFAULT_AVATAR.shoes),
  };
}
