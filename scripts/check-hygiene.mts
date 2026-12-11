// Repository hygiene gate: fail-closed check for zero .sh/.mjs files, zero
// forbidden lockfiles, zero legacy package-manager invocations, unified
// pnpm@10.17.1 pin + root pnpm-lock.yaml, and committed osdk/sdk-manifest.json.
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_PACKAGE_MANAGER = "pnpm@10.17.1";
const FORBIDDEN_LOCKFILES = new Set(["package-lock.json", "yarn.lock", "bun.lock", "bun.lockb"]);
const IGNORED_DIRS = new Set([".git", "node_modules", "dist", "target", ".nbb", ".cpcache"]);
const LEGACY_PM_TOOLS = ["n" + "pm", "ya" + "rn"];
const LEGACY_PM_CALL_RE = new RegExp(
  `(?<![A-Za-z0-9_./-])(?:${LEGACY_PM_TOOLS.join("|")})(?:\\s+(?:ci|install|run|test|exec|add|build|publish|dlx)|["']\\s*,\\s*\\[)`,
);

export interface LegacyToolFinding {
  file: string;
  line: number;
  text: string;
}

export interface HygieneSummary {
  ok: boolean;
  scannedFileCount: number;
  shFiles: string[];
  mjsFiles: string[];
  forbiddenLockfiles: string[];
  legacyToolCalls: LegacyToolFinding[];
  hasRootPnpmLock: boolean;
  hasOsdkManifest: boolean;
  packageManagers: Record<string, string>;
  errors: string[];
}

const defaultRepoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function walkRepoFiles(repoRoot: string, currentDir: string = repoRoot): Promise<string[]> {
  const entries = await readdir(currentDir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      files.push(...(await walkRepoFiles(repoRoot, join(currentDir, entry.name))));
    } else if (entry.isFile()) {
      const rel = join(currentDir, entry.name)
        .slice(repoRoot.length + 1)
        .replaceAll("\\", "/");
      files.push(rel);
    }
  }
  return files.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function shouldScanForLegacyCalls(rel: string): boolean {
  if (rel === "package.json" || rel === "app/package.json") return true;
  if (rel.startsWith(".github/workflows/")) return true;
  if (rel.startsWith("scripts/")) return true;
  if (rel.startsWith("osdk/") && !rel.startsWith("osdk/sdk/")) return true;
  if (rel.startsWith("app/scripts/")) return true;
  return false;
}

export async function runHygieneCheck(repoRoot: string = defaultRepoRoot): Promise<HygieneSummary> {
  const allFiles = await walkRepoFiles(repoRoot);

  const shFiles = allFiles.filter((f) => f.endsWith(".sh"));
  const mjsFiles = allFiles.filter((f) => f.endsWith(".mjs"));
  const forbiddenLockfiles = allFiles.filter((f) => FORBIDDEN_LOCKFILES.has(basename(f)));
  const hasRootPnpmLock = existsSync(join(repoRoot, "pnpm-lock.yaml"));
  const hasOsdkManifest = existsSync(join(repoRoot, "osdk/sdk-manifest.json"));

  const legacyToolCalls: LegacyToolFinding[] = [];
  for (const rel of allFiles.filter(shouldScanForLegacyCalls)) {
    const content = await readFile(join(repoRoot, rel), "utf8");
    const lines = content.split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx++) {
      const rawLine = lines[idx];
      const trimmed = rawLine.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("#") || trimmed.startsWith("*")) {
        continue;
      }
      if (LEGACY_PM_CALL_RE.test(rawLine)) {
        legacyToolCalls.push({
          file: rel,
          line: idx + 1,
          text: trimmed,
        });
      }
    }
  }

  const packageManagers: Record<string, string> = {};
  for (const pkgPath of ["package.json", "app/package.json"]) {
    const pkg = JSON.parse(await readFile(join(repoRoot, pkgPath), "utf8")) as {
      packageManager?: string;
    };
    packageManagers[pkgPath] = String(pkg.packageManager ?? "");
  }

  const errors: string[] = [];
  if (shFiles.length > 0) {
    errors.push(`Forbidden .sh files found: ${shFiles.join(", ")}`);
  }
  if (mjsFiles.length > 0) {
    errors.push(`Forbidden .mjs files found: ${mjsFiles.join(", ")}`);
  }
  if (forbiddenLockfiles.length > 0) {
    errors.push(`Forbidden lockfiles found: ${forbiddenLockfiles.join(", ")}`);
  }
  if (!hasRootPnpmLock) {
    errors.push("Root pnpm-lock.yaml is missing");
  }
  if (!hasOsdkManifest) {
    errors.push("osdk/sdk-manifest.json is missing");
  }
  if (legacyToolCalls.length > 0) {
    errors.push(
      `Legacy package-manager invocations found: ${legacyToolCalls.map((f) => `${f.file}:${f.line}`).join(", ")}`,
    );
  }
  for (const [pkgPath, pm] of Object.entries(packageManagers)) {
    if (pm !== EXPECTED_PACKAGE_MANAGER) {
      errors.push(
        `${pkgPath} packageManager mismatch: expected ${EXPECTED_PACKAGE_MANAGER}, got ${pm}`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    scannedFileCount: allFiles.length,
    shFiles,
    mjsFiles,
    forbiddenLockfiles,
    legacyToolCalls,
    hasRootPnpmLock,
    hasOsdkManifest,
    packageManagers,
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const summary = await runHygieneCheck();
  console.log(JSON.stringify(summary, null, 2));
  if (!summary.ok) {
    process.exit(1);
  }
}
