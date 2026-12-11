// Static build: dist/ is the whole app (HTML, CSS, JS) for the Tauri v3 shell
// and for a plain static host. No bundler and no dependency. Everything the
// app shows is read here from the repository's own files (blueprint.edn,
// physics.edn, docs/samples/operator-console.html) and pinned by digest in
// release.json; the app carries no second, hand-written copy.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { extractConsole, type ExtractedConsole } from "./console.mts";
import { readAll, type EdnMap } from "./edn.mts";
import { deriveIdentity, readBlueprint, type AppIdentity } from "./identity.mts";

export const TAURI = "3.0.0-alpha.6";
// The page talks to nothing but the Tauri IPC bridge. There is no external
// operation, so no other origin appears here.
export const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src ipc: http://ipc.localhost; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";

export interface RuntimePins {
  files: Record<string, string>;
  [key: string]: unknown;
}

export interface ClientDescriptor {
  schema: "kotoba.app.client-runtime.v1";
  target: "browser";
  profile: "trusted-page-v1";
  entry: "index.html";
  "local-state": {
    adapter: "localstorage";
    schema: string;
    version: number;
  };
  workers: unknown[];
  operations: unknown[];
}

export interface BuildData {
  identity: AppIdentity;
  version: string;
  blueprint: EdnMap;
  physics: EdnMap | null;
  console: ExtractedConsole | null;
  sources: Record<string, string>;
  descriptor: ClientDescriptor;
}

export interface ReleaseManifest {
  schema: "awai.app.artifact.v1";
  id: string;
  source: string;
  version: string;
  tauri: string;
  runtimePins: RuntimePins;
  sources: Record<string, string>;
  files: Record<string, string>;
}

export interface BuildResult {
  identity: AppIdentity;
  release: ReleaseManifest;
  data: BuildData;
}

interface AppPackageJson {
  version: string;
  itonami?: {
    id?: string;
    source?: string;
    title?: string;
  };
}

interface TauriConfig {
  identifier?: string;
  productName?: string;
  version?: string;
  app?: {
    windows?: Array<{ title?: string }>;
    security?: { csp?: string };
  };
}

const HTML_ESCAPE: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

const sha = (bytes: Buffer | string): string => createHash("sha256").update(bytes).digest("hex");

export async function build(
  appRoot: string = fileURLToPath(new URL("../", import.meta.url)),
): Promise<BuildResult> {
  const repo = resolve(appRoot, "..");
  const out = resolve(appRoot, "dist");
  const meta = JSON.parse(await readFile(resolve(appRoot, "package.json"), "utf8")) as AppPackageJson;

  const pins = JSON.parse(
    await readFile(resolve(appRoot, "vendor/PINS.json"), "utf8"),
  ) as RuntimePins;
  for (const [name, digest] of Object.entries(pins.files)) {
    if (sha(await readFile(resolve(appRoot, "vendor", name))) !== digest) {
      throw new Error(`canonical runtime pin drift: ${name}`);
    }
  }

  const sources: Record<string, string> = {};
  const source = async (relPath: string): Promise<string | null> => {
    const file = resolve(repo, relPath);
    if (!existsSync(file)) return null;
    const bytes = await readFile(file);
    sources[relPath] = sha(bytes);
    return bytes.toString("utf8");
  };

  const blueprintText = await source("blueprint.edn");
  if (blueprintText === null) throw new Error("blueprint.edn not found next to app/");
  const blueprint = readBlueprint(blueprintText);
  if (typeof meta.itonami?.source !== "string" || !meta.itonami.source) {
    throw new Error("package.json has no itonami.source; re-run scripts/scaffold.mts");
  }
  const identity = deriveIdentity(meta.itonami.source, blueprint);

  // The stamped files must agree with the blueprint they were stamped from.
  const conf = JSON.parse(
    await readFile(resolve(appRoot, "src-tauri/tauri.conf.json"), "utf8"),
  ) as TauriConfig;
  const expect = (what: string, got: unknown, want: unknown): void => {
    if (got !== want) {
      throw new Error(
        `${what} is ${JSON.stringify(got)}, blueprint.edn gives ${JSON.stringify(want)}; re-run scripts/scaffold.mts`,
      );
    }
  };
  expect("package.json itonami.id", meta.itonami?.id, identity.id);
  expect("package.json itonami.source", meta.itonami?.source, identity.source);
  expect("tauri.conf.json identifier", conf.identifier, identity.id);
  expect("tauri.conf.json productName", conf.productName, identity.productName);
  expect("tauri.conf.json window title", conf.app?.windows?.[0]?.title, identity.title);
  expect("tauri.conf.json version", conf.version, meta.version);
  expect("tauri.conf.json csp", conf.app?.security?.csp, CSP);

  const physicsText = await source("physics.edn");
  let physics: EdnMap | null = null;
  if (physicsText !== null) {
    const forms = readAll(physicsText);
    const firstForm = forms[0];
    if (
      forms.length !== 1 ||
      firstForm === null ||
      typeof firstForm !== "object" ||
      Array.isArray(firstForm) ||
      !("cases" in firstForm) ||
      !Array.isArray((firstForm as EdnMap).cases)
    ) {
      throw new Error("physics.edn must hold one map with :cases");
    }
    physics = firstForm as EdnMap;
  }
  const consoleText = await source("docs/samples/operator-console.html");
  const operatorConsole = consoleText === null ? null : extractConsole(consoleText);
  if (consoleText !== null && operatorConsole === null) {
    delete sources["docs/samples/operator-console.html"];
  }

  const descriptor: ClientDescriptor = {
    schema: "kotoba.app.client-runtime.v1",
    target: "browser",
    profile: "trusted-page-v1",
    entry: "index.html",
    "local-state": { adapter: "localstorage", schema: identity.stateSchema, version: 1 },
    workers: [],
    operations: [],
  };

  await rm(out, { recursive: true, force: true });
  await mkdir(join(out, "vendor"), { recursive: true });
  const escapedTitle = identity.title.replace(/[&<>"]/g, (c) => HTML_ESCAPE[c] ?? c);
  const index = (await readFile(resolve(appRoot, "src/index.html"), "utf8"))
    .replaceAll("{{CSP}}", CSP)
    .replaceAll("{{TITLE}}", escapedTitle);
  if (index.includes("{{")) throw new Error("index.html has an unfilled placeholder");
  await writeFile(join(out, "index.html"), index);
  for (const name of ["style.css", "app.js", "view.js"]) {
    await copyFile(resolve(appRoot, "src", name), join(out, name));
  }
  await copyFile(
    resolve(appRoot, "vendor/kotoba-client-runtime.js"),
    join(out, "vendor/kotoba-client-runtime.js"),
  );
  const data: BuildData = {
    identity,
    version: meta.version,
    blueprint,
    physics,
    console: operatorConsole,
    sources,
    descriptor,
  };
  await writeFile(join(out, "data.js"), `export default ${JSON.stringify(data, null, 1)};\n`);
  await writeFile(join(out, "descriptor.json"), `${JSON.stringify(descriptor, null, 2)}\n`);

  const names = [
    "index.html",
    "style.css",
    "app.js",
    "view.js",
    "data.js",
    "descriptor.json",
    "vendor/kotoba-client-runtime.js",
  ];
  const files: Record<string, string> = {};
  for (const name of names) {
    files[name] = sha(await readFile(join(out, name)));
  }
  const release: ReleaseManifest = {
    schema: "awai.app.artifact.v1",
    id: identity.id,
    source: identity.source,
    version: meta.version,
    tauri: TAURI,
    runtimePins: pins,
    sources,
    files,
  };
  await writeFile(join(out, "release.json"), `${JSON.stringify(release, null, 2)}\n`);
  return { identity, release, data };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { identity, release } = await build();
  console.log(
    `${identity.title} (${identity.id}) static build: ${Object.keys(release.files).length} pinned files from ${Object.keys(release.sources).length} sources`,
  );
}
