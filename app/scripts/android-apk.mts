// Build the debug Android APK (aarch64) for this classification-series app.
// Requires: Android SDK + NDK 27, JDK 21, Rust target aarch64-linux-android.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function resolveAndroidHome(env: NodeJS.ProcessEnv = process.env): string {
  const configured = env.ANDROID_HOME?.trim();
  return configured ? configured : join(homedir(), "Library/Android/sdk");
}

export function resolveNdkHome(androidHome: string, env: NodeJS.ProcessEnv = process.env): string {
  const configured = env.NDK_HOME?.trim();
  if (configured) {
    return configured;
  }
  const ndkRoot = join(androidHome, "ndk");
  if (!existsSync(ndkRoot)) {
    throw new Error(`Android NDK directory not found at ${ndkRoot}; set NDK_HOME explicitly`);
  }
  const versions = readdirSync(ndkRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const latest = versions.at(-1);
  if (!latest) {
    throw new Error(`No Android NDK versions found under ${ndkRoot}; set NDK_HOME explicitly`);
  }
  return join(ndkRoot, latest);
}

export function buildAndroidApk(
  appRoot: string = resolve(fileURLToPath(new URL("../", import.meta.url))),
): { apkPath: string; sha256: string } {
  const root = resolve(appRoot);
  const androidHome = resolveAndroidHome(process.env);
  const ndkHome = resolveNdkHome(androidHome, process.env);
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    ANDROID_HOME: androidHome,
    NDK_HOME: ndkHome,
  };

  const tauriBin = join(root, "node_modules/.bin/tauri");
  if (!existsSync(tauriBin)) {
    execFileSync("pnpm", ["--dir", root, "install", "--frozen-lockfile"], {
      cwd: root,
      env,
      stdio: "inherit",
    });
  }

  execFileSync("pnpm", ["--dir", root, "run", "build"], {
    cwd: root,
    env,
    stdio: "inherit",
  });

  const androidGenDir = join(root, "src-tauri/gen/android");
  if (!existsSync(androidGenDir)) {
    execFileSync(tauriBin, ["android", "init", "--ci"], {
      cwd: root,
      env,
      stdio: "inherit",
    });
  }

  // AGP packages incrementally into the old APK and keeps the space of replaced entries; start from none.
  rmSync(join(root, "src-tauri/gen/android/app/build/outputs/apk"), {
    recursive: true,
    force: true,
  });
  rmSync(join(root, "src-tauri/gen/android/app/build/intermediates/apk"), {
    recursive: true,
    force: true,
  });

  execFileSync(tauriBin, ["android", "build", "--debug", "--apk", "--target", "aarch64", "--ci"], {
    cwd: root,
    env,
    stdio: "inherit",
  });

  const apkPath = join(
    root,
    "src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk",
  );
  if (!existsSync(apkPath)) {
    throw new Error(`Expected debug APK was not produced at ${apkPath}`);
  }

  const sha256 = createHash("sha256").update(readFileSync(apkPath)).digest("hex");
  console.log(`${sha256}  ${apkPath}`);
  return { apkPath, sha256 };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildAndroidApk();
}
