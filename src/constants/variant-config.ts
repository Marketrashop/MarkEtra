export type VariantMode = "default" | "apparel" | "footwear" | "storage";

export type VariantConfig = {
  mode: VariantMode;
  secondaryLabel: "Size" | "Storage" | null;
  secondaryOptions: readonly string[];
};

const APPAREL_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const FOOTWEAR_SIZES = Array.from({ length: 17 }, (_, i) => `EU ${36 + i}`);
const PHONE_STORAGE = ["64GB", "128GB", "256GB", "512GB", "1TB", "2TB", "4TB"];
const COMPUTER_STORAGE = ["128GB", "256GB", "512GB", "1TB", "2TB", "4TB"];

const PHONE_WORDS = ["phone", "phones", "smartphone", "smartphones", "mobile", "mobiles", "tablet", "tablets", "ipad", "ipads"];
const COMPUTER_WORDS = ["computer", "computers", "laptop", "laptops", "notebook", "notebooks", "desktop", "desktops", "pc", "pcs", "macbook", "macbooks"];
const FOOTWEAR_WORDS = ["shoe", "shoes", "footwear", "sneaker", "sneakers", "sandal", "sandals", "boot", "boots"];
const APPAREL_WORDS = ["fashion", "clothing", "clothes", "apparel"];
const ACCESSORY_WORDS = ["accessories", "accessory", "case", "cases", "cover", "covers", "charger", "chargers", "cable", "cables", "protector", "protectors", "holder", "holders"];

const tokens = (slug: string) =>
  slug.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

export function parseStorageToGB(value: string): number | null {
  const m = value.trim().match(/^(\d+(?:\.\d+)?)\s*(gb|tb)$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return m[2].toLowerCase() === "tb" ? n * 1024 : n;
}

export function normalizeStorage(value: string): string {
  const m = value.trim().match(/^(\d+(?:\.\d+)?)\s*(gb|tb)$/i);
  return m ? `${Number(m[1])}${m[2].toUpperCase()}` : value.trim();
}

const DEFAULT_CONFIG: VariantConfig = {
  mode: "default",
  secondaryLabel: null,
  secondaryOptions: [],
};

export function resolveVariantConfig(slugs: string[]): VariantConfig {
  let phone = false;
  let computer = false;
  let footwear = false;
  let apparel = false;

  for (const slug of slugs) {
    const t = tokens(slug);
    const has = (words: string[]) => t.some((x) => words.includes(x));
    if (has(ACCESSORY_WORDS)) continue;
    if (has(PHONE_WORDS)) phone = true;
    if (has(COMPUTER_WORDS)) computer = true;
    if (has(FOOTWEAR_WORDS)) footwear = true;
    if (has(APPAREL_WORDS)) apparel = true;
  }

  if (phone || computer) {
    const options = [
      ...new Set([
        ...(phone ? PHONE_STORAGE : []),
        ...(computer ? COMPUTER_STORAGE : []),
      ]),
    ].sort((a, b) => (parseStorageToGB(a) ?? 0) - (parseStorageToGB(b) ?? 0));

    return { mode: "storage", secondaryLabel: "Storage", secondaryOptions: options };
  }

  if (footwear) {
    return { mode: "footwear", secondaryLabel: "Size", secondaryOptions: FOOTWEAR_SIZES };
  }

  if (apparel) {
    return { mode: "apparel", secondaryLabel: "Size", secondaryOptions: APPAREL_SIZES };
  }

  return DEFAULT_CONFIG;
}

export function validateVariantsForConfig(
  variants: {
    type: string;
    label?: string | null;
    sizes: { size?: string | null }[];
  }[],
  config: VariantConfig,
): string | null {
  if (config.mode === "default") return null;

  for (const [i, v] of variants.entries()) {
    if (v.type !== "COLOR") continue;

    const name = v.label?.trim() || `Variant ${i + 1}`;
    if (!v.label?.trim()) return `${name}: enter a color name.`;

    if (config.mode === "storage") {
      if (!v.sizes.length) return `${name}: add at least one storage option.`;

      const emptyIndex = v.sizes.findIndex((s) => !(s.size ?? "").trim());
      if (emptyIndex !== -1) {
        return `${name}: storage row ${emptyIndex + 1} is empty. Choose a capacity or remove the row.`;
      }

      const bad = v.sizes.find((s) => parseStorageToGB(s.size!) === null);
      if (bad) {
        return `${name}: "${bad.size}" is not valid storage (use e.g. 256GB or 1TB).`;
      }
    }
  }

  return null;
}