// The app's identity comes from the repository's own name, so the same
// app/ directory can be stamped into every repository of the
// classification series without a hand-written name anywhere. The
// blueprint is checked against that name, never trusted for naming: some
// repositories carry a blueprint id with the scheme part missing, so the
// blueprint id must be either the repository source or the source with its
// "<scheme>-" part removed, and anything else fails closed.
import { readAll, type EdnMap, type EdnValue } from "./edn.mts";

export const SCHEMES = {
  isic: { label: "ISIC Rev.4", colour: "#1F4E79" },
  isco: { label: "ISCO-08", colour: "#2E6B4F" },
  jsic: { label: "JSIC", colour: "#7A3B1E" },
  cofog: { label: "COFOG", colour: "#5B3A7A" },
  unspsc: { label: "UNSPSC", colour: "#3D4A57" },
} as const;

export type SchemeKey = keyof typeof SCHEMES;

export interface ParsedSource {
  source: string;
  scheme: SchemeKey;
  code: string;
  variant: string | null;
  slug: string;
}

export interface AppIdentity extends ParsedSource {
  id: string;
  title: string;
  productName: string;
  classification: string;
  stateSchema: string;
}

const APP_PREFIX = "app-itonami-";
const SERIES_PREFIX = "cloud-itonami-";
const SCHEME = Object.keys(SCHEMES).join("|");
const SOURCE = new RegExp(`^${SERIES_PREFIX}(${SCHEME})-(.+)$`);
const CODE = /^[0-9A-Za-z][0-9A-Za-z.]*$/;
const SUFFIX_PART = /^[0-9a-z]+$/;

function isBlueprintMap(value: EdnValue): value is EdnMap {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "itonami.blueprint/id" in value
  );
}

/** The single blueprint map of a blueprint.edn text. */
export function readBlueprint(text: string): EdnMap {
  const forms = readAll(text);
  const top = forms.length === 1 && Array.isArray(forms[0]) ? forms[0] : forms;
  const maps = top.filter(isBlueprintMap);
  if (maps.length !== 1) {
    throw new Error(`blueprint.edn must hold exactly one blueprint map, found ${maps.length}`);
  }
  return maps[0];
}

/**
 * Parse a series repository name into its parts. Accepts the name with or
 * without the `app-itonami-` prefix. Returns the canonical source (without
 * the prefix) plus scheme, bare code, suffix variant (or null) and slug.
 */
export function parseSource(source: unknown): ParsedSource {
  const raw = source;
  const name =
    typeof source === "string" && source.startsWith(APP_PREFIX)
      ? source.slice(APP_PREFIX.length)
      : source;
  const m = typeof name === "string" ? SOURCE.exec(name) : null;
  if (!m || typeof name !== "string") {
    throw new Error(`not a classification-series repository name: ${JSON.stringify(raw)}`);
  }
  const scheme = m[1] as SchemeKey;
  const tail = m[2];
  const [code, ...suffix] = tail.split("-");
  if (!CODE.test(code)) {
    throw new Error(`not a classification-series repository name: ${JSON.stringify(raw)}`);
  }
  for (const part of suffix) {
    if (!SUFFIX_PART.test(part)) {
      throw new Error(`not a classification-series repository name: ${JSON.stringify(raw)}`);
    }
  }
  const variant = suffix.length > 0 ? suffix.join("-") : null;
  const slug = (scheme + code + suffix.join("")).toLowerCase().replace(/[^0-9a-z]/g, "");
  return { source: name, scheme, code, variant, slug };
}

/**
 * Identity of the app for one series repository. The repository name is the
 * source of identity; the blueprint id must be exactly that source, or the
 * source with its "<scheme>-" part removed (some repositories omit the
 * scheme in the blueprint id). Anything else fails closed.
 */
export function deriveIdentity(source: unknown, blueprint: EdnMap): AppIdentity {
  const { source: canonical, scheme, code, variant, slug } = parseSource(source);
  const blueprintId = blueprint?.["itonami.blueprint/id"];
  const short = shortId(canonical, scheme);
  if (blueprintId !== canonical && blueprintId !== short) {
    throw new Error(
      `blueprint id ${JSON.stringify(blueprintId)} does not match repository source ${JSON.stringify(canonical)} ` +
        `(expected ${JSON.stringify(canonical)} or ${JSON.stringify(short)})`,
    );
  }
  const name = blueprint["itonami.blueprint/name"];
  if (typeof name !== "string" || !name.trim()) {
    throw new Error("blueprint has no :itonami.blueprint/name");
  }
  const title = name.trim();
  if (/[\u0000-\u001f]/.test(title)) {
    throw new Error(`blueprint name is not usable as a product name: ${JSON.stringify(name)}`);
  }
  const productName = title.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();
  if (!productName) {
    throw new Error(`blueprint name is not usable as a product name: ${JSON.stringify(name)}`);
  }
  return {
    source: canonical,
    scheme,
    code,
    variant,
    slug,
    id: `network.itonami.${slug}`,
    title,
    productName,
    classification: `${SCHEMES[scheme].label} ${code}`,
    stateSchema: `itonami.series.${slug}.v1`,
  };
}

/** The source with its "<scheme>-" part removed (the scheme-less blueprint form). */
function shortId(canonical: string, scheme: SchemeKey): string {
  return `${SERIES_PREFIX}${canonical.slice(SERIES_PREFIX.length).replace(`${scheme}-`, "")}`;
}
