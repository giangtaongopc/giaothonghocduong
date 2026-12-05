/** Chỉ bật món rời cho các tệp đã đo mốc ở tư thế bind. */
export const WARDROBE_HAIR = [
  { id: "original", label: "Tóc gốc" },
  { id: "side-part", label: "Tóc rẽ ngôi 7/3" },
  { id: "bob", label: "Tóc bob" },
  { id: "ponytail", label: "Tóc đuôi ngựa" },
] as const;

export interface WardrobeChoice {
  hair: (typeof WARDROBE_HAIR)[number]["id"];
  helmet: boolean;
  scarf: boolean;
  uniform: boolean;
  trousers: boolean;
}

export const ORIGINAL_WARDROBE: WardrobeChoice = { hair: "original", helmet: false, scarf: false, uniform: false, trousers: false };

export type WardrobePart = Exclude<WardrobeChoice["hair"], "original"> | "helmet" | "scarf" | "trousers";
export const wardrobePath = (id: WardrobePart) => `/gs2/assets/wardrobe-v1/${id}.glb`;

export function wardrobeParts(choice: WardrobeChoice): WardrobePart[] {
  const parts: WardrobePart[] = [];
  if (choice.helmet) parts.push("helmet");
  else if (choice.hair !== "original") parts.push(choice.hair);
  if (choice.scarf) parts.push("scarf");
  if (choice.trousers) parts.push("trousers");
  return parts;
}

type Triple = [number, number, number];
interface FitProfile {
  version: "0" | "1";
  /** Tọa độ gốc GLB ở tư thế bind, trước rotateVRM0. */
  crown: Triple;
  neck: Triple;
  headScale: Triple;
  scarfScale: Triple;
  uniform: boolean;
}

const FIT: Readonly<Record<string, FitProfile>> = {
  "/gs2/lab/vrm/VRM1_Constraint_Twist_Sample.vrm": {
    version: "1", crown: [0, 1.598, -.028], neck: [0, 1.311, -.034],
    headScale: [1.17, 1.08, 1.11], scarfScale: [1.29, 1, 1.35], uniform: false,
  },
  "/gs2/assets/vrm/CHAR-STUDENT-MALE-VRM-001.vrm": {
    version: "0", crown: [.0005, 1.758, -.006], neck: [.0005, 1.454, .008],
    headScale: [1.2, 1.13, 1.17], scarfScale: [1.38, 1.13, 1.38], uniform: true,
  },
  "/gs2/assets/vrm/CHAR-STUDENT-FEMALE-VRM-001.vrm": {
    version: "0", crown: [.001, 1.598, .022], neck: [.0002, 1.28, .017],
    headScale: [1.18, 1.08, 1.13], scarfScale: [1.17, 1, 1.34], uniform: true,
  },
};

export function wardrobeProfile(url: string | ArrayBuffer): FitProfile | undefined {
  return typeof url === "string" ? FIT[url] : undefined;
}
