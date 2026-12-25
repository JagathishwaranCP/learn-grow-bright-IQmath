import { homeTiles } from "@/lib/site-data";

export interface FeatureFlags {
  explore: boolean;
  googleAuth: boolean;
  support: boolean;
  registrationForms: boolean;
  publicProfiles: boolean;
  homeTiles: string[];
}

const FEATURE_KEY = "iqmath.features";

export const defaultFeatures: FeatureFlags = {
  explore: true,
  googleAuth: true,
  support: true,
  registrationForms: true,
  publicProfiles: true,
  homeTiles: homeTiles.map((tile) => tile.href),
};

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function readBoolean(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

export function readFeatures(): FeatureFlags {
  try {
    const raw = localStorage.getItem(FEATURE_KEY);
    if (!raw) return defaultFeatures;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return defaultFeatures;
    const tiles =
      "homeTiles" in parsed && Array.isArray(parsed.homeTiles)
        ? parsed.homeTiles.filter(isString).map((href) => (href === "/resources/coding" ? "/practice/coding" : href))
        : defaultFeatures.homeTiles;
    return {
      explore: "explore" in parsed ? readBoolean(parsed.explore, true) : true,
      googleAuth: "googleAuth" in parsed ? readBoolean(parsed.googleAuth, true) : true,
      support: "support" in parsed ? readBoolean(parsed.support, true) : true,
      registrationForms: "registrationForms" in parsed ? readBoolean(parsed.registrationForms, true) : true,
      publicProfiles: "publicProfiles" in parsed ? readBoolean(parsed.publicProfiles, true) : true,
      homeTiles: tiles.length > 0 ? tiles : defaultFeatures.homeTiles,
    };
  } catch {
    return defaultFeatures;
  }
}

export function writeFeatures(flags: FeatureFlags) {
  localStorage.setItem(FEATURE_KEY, JSON.stringify(flags));
}
