// In-process Palantir Foundry v2 OSDK runtime for
// cloud-itonami/app-itonami-cloud-itonami-isic-6910-legalsupport.
// Seeds canonical domain facts from blueprint.edn, schema/jurisdiction-rule.edn,
// and data/jurisdiction-rules.datoms.edn and enforces fail-closed governance:
//   - Uncatalogued jurisdictions refused by default (15 catalogued codes only)
//   - :revenue/per-referral-fee & :revenue/success-fee-share refused by design
//   - ADR O1/D9 user-selected licensed lawyer handoff + explicit consent + zero referral fee
//   - Green-Cross Security (ADR-2608130100): egressPermitted strictly false by default
//   - Credential Cards (ADR-0093): credentialCardRef only, raw secrets refused
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createClient, type Client } from "@osdk/client";
import { OntologyIrToFullMetadataConverter } from "@osdk/generator-converters.ontologyir";
import { readAll, type EdnMap } from "../app/scripts/edn.mts";
import { readBlueprint } from "../app/scripts/identity.mts";
import {
  ONTOLOGY_API_NAME,
  ONTOLOGY_DESCRIPTION,
  ONTOLOGY_DISPLAY_NAME,
  ONTOLOGY_RID,
} from "./generate-sdk.mts";

type OntologyIr = Parameters<typeof OntologyIrToFullMetadataConverter.getFullMetadataFromIr>[0];
type FullMetadata = ReturnType<typeof OntologyIrToFullMetadataConverter.getFullMetadataFromIr>;

export const VALID_VERDICTS = new Set(["admissible", "conditional", "prohibited", "unsettled"]);
export const VALID_ACTOR_KINDS = new Set(["LegalSupportAdvisor", "LegalSupportGovernor"]);
export const REFUSED_REVENUE_MODELS = new Set([
  "revenue/per-referral-fee",
  "revenue/success-fee-share",
]);

export const CANONICAL_YAKUWARI = new Set([
  "bengo-soudan",
  "bengo-bengoshi",
  "horitsu-jimusho",
  "saiban",
  "kensatsu",
  "gyosei-tetsuzuki",
]);

export const CHOKAI_SHIKKO_JOTAI = new Set([
  "gyomu-teishi",
  "taikai-meirei",
  "jomei",
  "toroku-massho",
  "shikko",
  "suspended",
  "revoked",
  "disbarred",
]);

export const KNOWN_GAPS_SLA_MAX_NICHI = 180;

const ISO8601_RE =
  /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|([+-])(\d{2}):(\d{2})))?$/;
const GAP_DATE_RE = /(\d{4}-\d{2}-\d{2})/;

const YAKUWARI_KINSHI_KOI: Record<string, ReadonlySet<string>> = {
  "bengo-soudan": new Set([
    "bengoshi-seisa",
    "jimusho-kanri",
    "dairi-koso",
    "saiban-handan",
    "kensatsu-kiso",
    "gyosei-shobun",
  ]),
  "bengo-bengoshi": new Set(["saiban-handan", "kensatsu-kiso", "gyosei-shobun"]),
  "horitsu-jimusho": new Set([
    "bengoshi-seisa",
    "saiban-handan",
    "kensatsu-kiso",
    "gyosei-shobun",
  ]),
  saiban: new Set([
    "bengoshi-seisa",
    "dairi-koso",
    "jimusho-kanri",
    "kensatsu-kiso",
    "gyosei-shobun",
  ]),
  kensatsu: new Set([
    "bengoshi-seisa",
    "dairi-koso",
    "jimusho-kanri",
    "saiban-handan",
    "gyosei-shobun",
  ]),
  "gyosei-tetsuzuki": new Set([
    "bengoshi-seisa",
    "dairi-koso",
    "jimusho-kanri",
    "saiban-handan",
    "kensatsu-kiso",
  ]),
};

const YAKUWARI_KINSHI_MODE: Record<string, ReadonlySet<string>> = {
  "bengo-soudan": new Set(["mode/referral-placement"]),
  "bengo-bengoshi": new Set(["mode/referral-placement"]),
  "horitsu-jimusho": new Set(["mode/referral-placement"]),
  saiban: new Set([
    "mode/legal-analysis",
    "mode/lawyer-reviewed",
    "mode/inhouse-reviewed",
    "mode/referral-placement",
  ]),
  kensatsu: new Set([
    "mode/legal-analysis",
    "mode/lawyer-reviewed",
    "mode/inhouse-reviewed",
    "mode/referral-placement",
  ]),
  "gyosei-tetsuzuki": new Set([
    "mode/legal-analysis",
    "mode/lawyer-reviewed",
    "mode/inhouse-reviewed",
    "mode/referral-placement",
  ]),
};

const KENMU_KINSHI_PAIRS = new Set([
  "bengo-bengoshi|bengo-soudan",
  "bengo-bengoshi|gyosei-tetsuzuki",
  "bengo-bengoshi|kensatsu",
  "bengo-bengoshi|saiban",
  "bengo-soudan|kensatsu",
  "bengo-soudan|saiban",
  "gyosei-tetsuzuki|kensatsu",
  "gyosei-tetsuzuki|saiban",
  "horitsu-jimusho|kensatsu",
  "horitsu-jimusho|saiban",
  "kensatsu|saiban",
]);

const BENGO_RYOIKI = new Set(["bengo-soudan", "bengo-bengoshi", "horitsu-jimusho"]);
const KOKENRYOKU_RYOIKI = new Set(["saiban", "kensatsu", "gyosei-tetsuzuki"]);

const CREDENTIAL_CARD_REF_RE = /^credcard:[a-z0-9][a-z0-9._:/-]{2,127}$/;
const RAW_SECRET_PATTERNS: readonly RegExp[] = [
  /\bsk-[A-Za-z0-9_-]{8,}/,
  /\bghp_[A-Za-z0-9]{12,}/,
  /\bgithub_pat_[A-Za-z0-9_]{12,}/,
  /\bglpat-[A-Za-z0-9_-]{8,}/,
  /\blin_api_[A-Za-z0-9]{8,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bBearer\s+[A-Za-z0-9._-]{8,}/i,
  /BEGIN\s+(?:RSA\s+|EC\s+|OPENSSH\s+)?PRIVATE\s+KEY/i,
  /(?:password|secret|token|api[_-]?key)\s*[:=]/i,
];

export interface RecordedOsdkRequest {
  method: string;
  pathname: string;
  body?: Record<string, unknown>;
}

export interface ValidationFailure {
  code: string;
  parameter?: string;
  message: string;
}

export interface SeedStats {
  blueprintId: string;
  isicRev5: string;
  schemaAttributeCount: number;
  jurisdictionCount: number;
  ruleCount: number;
  verdictCount: number;
  revenuePolicyCount: number;
  permittedRevenueModels: string[];
  refusedRevenueModels: string[];
}

export interface RuntimeStore {
  objects: Record<string, Map<string, Record<string, unknown>>>;
  knownGaps: Map<string, string[]>;
}

export interface LegalSupportRuntime {
  client: Client;
  store: RuntimeStore;
  requests: RecordedOsdkRequest[];
  seedStats: SeedStats;
  metadata: FullMetadata;
}

const osdkDir = import.meta.dirname;
const defaultRepoRoot = resolve(osdkDir, "..");

export function normalizeRevenueModelCode(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.startsWith(":") ? trimmed.slice(1) : trimmed;
}

export function normalizeModeCode(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.startsWith(":") ? trimmed.slice(1) : trimmed;
}

export function parseIso8601Ms(raw: unknown): number | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  const match = ISO8601_RE.exec(trimmed);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const hh = match[4] ? Number(match[4]) : 0;
  const mm = match[5] ? Number(match[5]) : 0;
  const ss = match[6] ? Number(match[6]) : 0;
  const fracRaw = match[7];
  const fms =
    fracRaw === undefined
      ? 0
      : fracRaw.length === 1
        ? Number(fracRaw) * 100
        : fracRaw.length === 2
          ? Number(fracRaw) * 10
          : Number(fracRaw);
  const tz = match[8];
  const tzSign = match[9];
  const tzH = match[10] ? Number(match[10]) : 0;
  const tzM = match[11] ? Number(match[11]) : 0;
  const isLeap = y % 400 === 0 || (y % 4 === 0 && y % 100 !== 0);
  const daysInMonth =
    m === 2 ? (isLeap ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : m >= 1 && m <= 12 ? 31 : 0;
  if (
    m < 1 ||
    m > 12 ||
    d < 1 ||
    d > daysInMonth ||
    hh > 23 ||
    mm > 59 ||
    ss > 59 ||
    tzH > 23 ||
    tzM > 59
  ) {
    return null;
  }
  const tzOffsetMs =
    !tz || tz === "Z" ? 0 : (tzSign === "+" ? 1 : -1) * (tzH * 3600 + tzM * 60) * 1000;
  return Date.UTC(y, m - 1, d, hh, mm, ss, fms) - tzOffsetMs;
}

export function findVerdict(
  store: RuntimeStore,
  jurisdiction: string,
  modeKind: "service" | "revenue",
  rawMode: string,
): Record<string, unknown> | undefined {
  const mode = normalizeModeCode(rawMode);
  for (const row of store.objects.JurisdictionVerdict.values()) {
    if (row.jurisdiction === jurisdiction && row.modeKind === modeKind && row.mode === mode) {
      return row;
    }
  }
  return undefined;
}

export function validateChokaiShikko(
  chokaiJotai: string,
  chokaiKokuchiAt: string,
  evaluatedAt: string,
): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  const jotai = chokaiJotai.trim();
  const kokuchi = chokaiKokuchiAt.trim();
  const jotaiShikko = jotai !== "" && jotai !== "seijo" && jotai !== "active";
  let kokuchiShikko = false;
  if (kokuchi !== "") {
    const kokuchiMs = parseIso8601Ms(kokuchi);
    const evalMs = parseIso8601Ms(evaluatedAt);
    if (kokuchiMs === null || evalMs === null || kokuchiMs <= evalMs) {
      kokuchiShikko = true;
    }
  }
  if (jotaiShikko || kokuchiShikko || (jotai !== "" && CHOKAI_SHIKKO_JOTAI.has(jotai))) {
    failures.push({
      code: "chokai-kokuchi-shikko-hold",
      parameter: jotaiShikko ? "chokaiJotai" : "chokaiKokuchiAt",
      message: `N03 (Supreme Court S42.9.27): immediate HOLD on disciplinary revocation/suspension notice (chokaiJotai=${JSON.stringify(jotai)}, chokaiKokuchiAt=${JSON.stringify(kokuchi)})`,
    });
  }
  return failures;
}

export function validateGaibuKensho(gaibuKenshoJotai: string): ValidationFailure[] {
  const jotai = gaibuKenshoJotai.trim();
  if (jotai !== "" && jotai !== "verified") {
    return [
      {
        code: "gaibu-kensho-shippai-hold",
        parameter: "gaibuKenshoJotai",
        message: `004 external verification fail-closed HOLD: gaibuKenshoJotai=${JSON.stringify(jotai)} is not 'verified'`,
      },
    ];
  }
  return [];
}

export function validateSendoSla(
  jurisdiction: string,
  evaluatedAt: string,
  maxNichi: number,
  store: RuntimeStore,
): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  if (!store.objects.LegalJurisdiction.has(jurisdiction)) {
    failures.push({
      code: "sendo-sla-mi-shusai",
      parameter: "jurisdiction",
      message: `Jurisdiction ${JSON.stringify(jurisdiction)} is uncatalogued for freshness SLA`,
    });
    return failures;
  }
  const evalMs = parseIso8601Ms(evaluatedAt);
  if (evalMs === null || !Number.isInteger(maxNichi) || maxNichi <= 0) {
    failures.push({
      code: "sendo-sla-kijunbi-fubi",
      parameter: "evaluatedAt",
      message: `Invalid freshness SLA evaluatedAt=${JSON.stringify(evaluatedAt)} or maxNichi=${String(maxNichi)}`,
    });
    return failures;
  }
  const rules = [...store.objects.JurisdictionRule.values()].filter(
    (r) => r.jurisdiction === jurisdiction,
  );
  if (rules.length === 0) {
    failures.push({
      code: "known-gaps-sendo-sla-choka",
      parameter: "evaluatedAt",
      message: `005: no rules found for ${jurisdiction} (fail-closed)`,
    });
    return failures;
  }
  let oldestMs: number | null = null;
  let oldestStr = "";
  for (const r of rules) {
    const retStr = asString(r.retrievedAt);
    const ms = parseIso8601Ms(retStr);
    if (ms === null) {
      failures.push({
        code: "known-gaps-sendo-sla-choka",
        parameter: "evaluatedAt",
        message: `005: rule ${asString(r.ruleId)} missing valid retrievedAt`,
      });
      return failures;
    }
    if (oldestMs === null || ms < oldestMs) {
      oldestMs = ms;
      oldestStr = retStr;
    }
  }
  if (oldestMs !== null) {
    const ageNichi = Math.trunc(evalMs / 86400000) - Math.trunc(oldestMs / 86400000);
    if (ageNichi > maxNichi) {
      failures.push({
        code: "known-gaps-sendo-sla-choka",
        parameter: "evaluatedAt",
        message: `005: oldest rule retrievedAt=${oldestStr} is ${ageNichi} days old (> SLA ${maxNichi} days)`,
      });
    }
  }
  const gaps = store.knownGaps.get(jurisdiction) ?? [];
  for (const gap of gaps) {
    const m = GAP_DATE_RE.exec(gap);
    if (m) {
      const gapMs = parseIso8601Ms(m[1]);
      if (gapMs !== null && evalMs >= gapMs) {
        failures.push({
          code: "known-gaps-sendo-sla-choka",
          parameter: "evaluatedAt",
          message: `005: known-gap effective date ${m[1]} reached (re-verification required)`,
        });
      }
    }
  }
  return failures;
}

export function validateRinriShohekiParams(params: {
  yakuwari: string;
  taishoYakuwari?: string;
  kenmuYakuwari?: string;
  dokusenKoi?: string;
  serviceMode?: string;
  disputeArisen?: boolean;
  jimushoId?: string;
  taishoJimushoId?: string;
  aitegataKanyo?: boolean;
  kakuriTaisho?: boolean;
  eachOperationDoi?: boolean;
}): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  const yakuwari = params.yakuwari.trim();
  const taisho = (params.taishoYakuwari ?? "").trim();
  const kenmuList = (params.kenmuYakuwari ?? "")
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const koi = (params.dokusenKoi ?? "").trim().replace(/^:?koi\//, "");
  const serviceMode = normalizeModeCode(params.serviceMode ?? "");

  if (!CANONICAL_YAKUWARI.has(yakuwari)) {
    failures.push({
      code: "rinri-shoheki-michi-yakuwari",
      parameter: "yakuwari",
      message: `Role ${JSON.stringify(yakuwari)} is not one of the 6 canonical Japanese romaji roles (${[...CANONICAL_YAKUWARI].join(", ")})`,
    });
    return failures;
  }
  if (taisho !== "" && !CANONICAL_YAKUWARI.has(taisho)) {
    failures.push({
      code: "rinri-shoheki-michi-yakuwari",
      parameter: "taishoYakuwari",
      message: `Target role ${JSON.stringify(taisho)} is not one of the 6 canonical Japanese romaji roles`,
    });
  }
  for (const k of kenmuList) {
    if (!CANONICAL_YAKUWARI.has(k)) {
      failures.push({
        code: "rinri-shoheki-michi-yakuwari",
        parameter: "kenmuYakuwari",
        message: `Concurrent role ${JSON.stringify(k)} is not one of the 6 canonical Japanese romaji roles`,
      });
    } else if (k !== yakuwari) {
      const pair = [yakuwari, k].sort().join("|");
      if (KENMU_KINSHI_PAIRS.has(pair)) {
        failures.push({
          code: "rinri-shoheki-kenmu-kinshi",
          parameter: "kenmuYakuwari",
          message: `Incompatible concurrent roles on same matter: ${yakuwari} + ${k}`,
        });
      }
    }
  }
  if (koi !== "" && YAKUWARI_KINSHI_KOI[yakuwari]?.has(koi)) {
    failures.push({
      code: "dokusen-gyomu-kyokai-ihan",
      parameter: "dokusenKoi",
      message: `Exclusive-practice boundary violation: role ${yakuwari} cannot perform ${koi}`,
    });
  }
  if (serviceMode !== "" && YAKUWARI_KINSHI_MODE[yakuwari]?.has(serviceMode)) {
    failures.push({
      code: "dokusen-gyomu-kyokai-ihan",
      parameter: "serviceMode",
      message: `Exclusive-practice boundary violation: role ${yakuwari} cannot use ${serviceMode}`,
    });
  }
  if (yakuwari === "gyosei-tetsuzuki" && params.disputeArisen === true) {
    failures.push({
      code: "dokusen-gyomu-kyokai-ihan",
      parameter: "disputeArisen",
      message: "Attorneys Act Art. 72 / Gyoseishoshi Act Art. 19 boundary: gyosei-tetsuzuki cannot handle disputed matters",
    });
  }
  if (params.aitegataKanyo === true || params.kakuriTaisho === true) {
    failures.push({
      code: "rinri-shoheki-rieki-sohan",
      parameter: params.aitegataKanyo === true ? "aitegataKanyo" : "kakuriTaisho",
      message: "Attorneys Act Art. 25 conflict / ethical wall quarantine refusal",
    });
  }
  if (taisho !== "" && CANONICAL_YAKUWARI.has(taisho) && taisho !== yakuwari) {
    if (
      (KOKENRYOKU_RYOIKI.has(yakuwari) && BENGO_RYOIKI.has(taisho)) ||
      (BENGO_RYOIKI.has(yakuwari) && KOKENRYOKU_RYOIKI.has(taisho)) ||
      (KOKENRYOKU_RYOIKI.has(yakuwari) && KOKENRYOKU_RYOIKI.has(taisho))
    ) {
      failures.push({
        code: "rinri-shoheki-data-kyokai-ihan",
        parameter: "taishoYakuwari",
        message: `Ethical wall violation: ${yakuwari} cannot cross-access privileged data of ${taisho}`,
      });
    } else if (
      (yakuwari === "bengo-soudan" && (taisho === "bengo-bengoshi" || taisho === "horitsu-jimusho")) ||
      ((yakuwari === "bengo-bengoshi" || yakuwari === "horitsu-jimusho") && taisho === "bengo-soudan")
    ) {
      if (params.eachOperationDoi !== true) {
        failures.push({
          code: "rinri-shoheki-data-kyokai-ihan",
          parameter: "eachOperationDoi",
          message: `Ethical wall violation: ${yakuwari} <-> ${taisho} requires eachOperationDoi=true`,
        });
      }
    } else if (
      (yakuwari === "bengo-bengoshi" || yakuwari === "horitsu-jimusho") &&
      (taisho === "bengo-bengoshi" || taisho === "horitsu-jimusho")
    ) {
      const j1 = (params.jimushoId ?? "").trim();
      const j2 = (params.taishoJimushoId ?? "").trim();
      if (!j1 || !j2 || j1 !== j2) {
        failures.push({
          code: "rinri-shoheki-data-kyokai-ihan",
          parameter: "taishoJimushoId",
          message: `Ethical wall violation: cross-firm access (${JSON.stringify(j1)} != ${JSON.stringify(j2)}) refused`,
        });
      }
    }
  }
  return failures;
}

function validateShomeiForMode(
  jurisdiction: string,
  caseId: string,
  modeKind: "service" | "revenue",
  rawMode: string,
  shomeiId: string,
  evaluatedAt: string,
  store: RuntimeStore,
): ValidationFailure[] {
  const mode = normalizeModeCode(rawMode);
  if (!jurisdiction || !mode || !store.objects.LegalJurisdiction.has(jurisdiction)) {
    return [];
  }
  const verdictRow = findVerdict(store, jurisdiction, modeKind, mode);
  const verdict = asString(verdictRow?.verdict);
  if (verdict === "admissible") {
    return [];
  }
  if (verdict === "prohibited" || verdict === "unsettled" || verdict === "") {
    return [
      {
        code: modeKind === "service" ? "service-mode-not-admissible" : "revenue-mode-not-admissible",
        parameter: modeKind === "service" ? "serviceMode" : "revenueModelCode",
        message: `${modeKind} mode ${JSON.stringify(mode)} in ${jurisdiction} has verdict ${JSON.stringify(verdict || "uncovered")} (fail-closed)`,
      },
    ];
  }
  // verdict === "conditional": require valid matter-bound, expiry-bound AnkenShomei
  const trimmedId = shomeiId.trim();
  if (/^\[.*\]$/.test(trimmedId)) {
    return [
      {
        code: "shomei-hadaka-tuple-kyohi",
        parameter: "shomeiId",
        message: `Bare tuple attestation ${JSON.stringify(trimmedId)} is rejected fail-closed; AnkenShomei with caseId and expiresAt is required`,
      },
    ];
  }
  const shomei = trimmedId ? store.objects.AnkenShomei.get(trimmedId) : undefined;
  if (!shomei) {
    return [
      {
        code: modeKind === "service" ? "service-mode-not-admissible" : "revenue-mode-not-admissible",
        parameter: "shomeiId",
        message: `Conditional ${modeKind} mode ${JSON.stringify(mode)} in ${jurisdiction} requires a registered AnkenShomei`,
      },
    ];
  }
  if (asString(shomei.caseId) !== caseId) {
    return [
      {
        code: "shomei-anken-oudan-replay",
        parameter: "shomeiId",
        message: `B10-6910-N01 cross-matter replay refused: AnkenShomei ${trimmedId} is bound to ${JSON.stringify(shomei.caseId)}, not ${JSON.stringify(caseId)}`,
      },
    ];
  }
  if (asString(shomei.shomeiKind) !== modeKind || normalizeModeCode(asString(shomei.mode)) !== mode) {
    return [
      {
        code: "shomei-keishiki-fubi",
        parameter: "shomeiId",
        message: `AnkenShomei ${trimmedId} does not match (${modeKind}, ${mode})`,
      },
    ];
  }
  const attestedMs = parseIso8601Ms(shomei.attestedAt);
  const expiresMs = parseIso8601Ms(shomei.expiresAt);
  const evalMs = parseIso8601Ms(evaluatedAt);
  if (attestedMs === null || expiresMs === null || attestedMs > expiresMs) {
    return [
      {
        code: "shomei-keishiki-fubi",
        parameter: "shomeiId",
        message: `AnkenShomei ${trimmedId} has invalid attestedAt/expiresAt window`,
      },
    ];
  }
  if (evalMs === null || evalMs > expiresMs) {
    return [
      {
        code: "shomei-kigen-gire",
        parameter: "evaluatedAt",
        message: `AnkenShomei ${trimmedId} expired at ${asString(shomei.expiresAt)} for evaluatedAt=${JSON.stringify(evaluatedAt)}`,
      },
    ];
  }
  return [];
}

export function isRawSecretMaterial(value: string): boolean {
  return RAW_SECRET_PATTERNS.some((pattern) => pattern.test(value));
}

export function isValidCredentialCardRef(value: unknown): value is string {
  return (
    typeof value === "string" &&
    CREDENTIAL_CARD_REF_RE.test(value) &&
    !isRawSecretMaterial(value)
  );
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function makeValidationResponse(failures: readonly ValidationFailure[]) {
  if (failures.length === 0) {
    return {
      result: "VALID",
      submissionCriteria: [],
      parameters: {},
    };
  }
  const parameters: Record<string, unknown> = {};
  for (const failure of failures) {
    if (failure.parameter) {
      parameters[failure.parameter] = {
        result: "INVALID",
        evaluatedConstraints: [],
        required: true,
      };
    }
  }
  return {
    result: "INVALID",
    submissionCriteria: failures.map((failure) => ({
      configuredFailureMessage: `[${failure.code}] ${failure.message}`,
      result: "INVALID",
    })),
    parameters,
  };
}

function makeObjectRecord(
  apiName: string,
  primaryKey: string,
  title: string,
  props: Record<string, unknown>,
): Record<string, unknown> {
  return {
    __apiName: apiName,
    __primaryKey: primaryKey,
    __title: title,
    ...props,
  };
}

async function loadSeedData(repoRoot: string): Promise<{
  store: RuntimeStore;
  seedStats: SeedStats;
}> {
  const blueprintText = await readFile(join(repoRoot, "blueprint.edn"), "utf8");
  const blueprint = readBlueprint(blueprintText);

  const schemaText = await readFile(join(repoRoot, "schema/jurisdiction-rule.edn"), "utf8");
  const schemaForms = readAll(schemaText);
  const schemaMap = schemaForms[0] as EdnMap;
  const schemaAttributeCount = Object.keys(schemaMap).length;

  const datomsText = await readFile(join(repoRoot, "data/jurisdiction-rules.datoms.edn"), "utf8");
  const datomForms = readAll(datomsText);
  const datoms = (Array.isArray(datomForms[0]) ? datomForms[0] : []) as EdnMap[];

  const coverage = (blueprint["itonami.blueprint/jurisdiction-coverage"] ?? {}) as EdnMap;
  const catalogued = asStringArray(coverage.catalogued);
  const coverageNote = asString(coverage.note);

  const revModel = (blueprint["itonami.blueprint/revenue-model"] ?? {}) as EdnMap;
  const permittedRevenueModels = asStringArray(revModel.permitted).map(normalizeRevenueModelCode);
  const refusedRevenueModels = asStringArray(revModel["refused-by-design"]).map(
    normalizeRevenueModelCode,
  );
  const revNote = asString(revModel.note);

  const store: RuntimeStore = {
    objects: {
      LegalJurisdiction: new Map(),
      JurisdictionRule: new Map(),
      JurisdictionVerdict: new Map(),
      RevenueGatePolicy: new Map(),
      LegalSupportCase: new Map(),
      DocumentAssemblyDraft: new Map(),
      LicensedLawyerHandoff: new Map(),
      GovernorDecisionReceipt: new Map(),
      AnkenShomei: new Map(),
      RinriShohekiKensa: new Map(),
    },
    knownGaps: new Map(),
  };

  for (const code of catalogued) {
    const countryAlpha3 = code.split("-")[0] ?? code;
    store.objects.LegalJurisdiction.set(
      code,
      makeObjectRecord("LegalJurisdiction", code, code, {
        jurisdictionCode: code,
        countryAlpha3,
        catalogued: true,
        catalogStatus: "catalogued",
        failClosedDefault: true,
        notes: coverageNote,
      }),
    );
  }

  for (const code of permittedRevenueModels) {
    const policyId = `policy:${code}`;
    store.objects.RevenueGatePolicy.set(
      policyId,
      makeObjectRecord("RevenueGatePolicy", policyId, code, {
        policyId,
        revenueModelCode: code,
        permittedByDesign: true,
        rationale: revNote,
      }),
    );
  }
  for (const code of refusedRevenueModels) {
    const policyId = `policy:${code}`;
    store.objects.RevenueGatePolicy.set(
      policyId,
      makeObjectRecord("RevenueGatePolicy", policyId, code, {
        policyId,
        revenueModelCode: code,
        permittedByDesign: false,
        rationale: "Refused by design across all jurisdictions (referral-fee-free invariant).",
      }),
    );
  }

  let verdictIdx = 0;
  for (const datom of datoms) {
    const kind = asString(datom["legal/fact-kind"]);
    const jurisdiction = asString(datom["legal/jurisdiction"]);
    if (kind === "rule") {
      const ruleId = asString(datom["legal/rule-id"]);
      if (!ruleId) continue;
      const ruleTitle = asString(datom["legal/rule-title"]) || ruleId;
      store.objects.JurisdictionRule.set(
        ruleId,
        makeObjectRecord("JurisdictionRule", ruleId, ruleTitle, {
          ruleId,
          jurisdiction,
          ruleTitle,
          instrument: asString(datom["legal/instrument"]),
          verification: asString(datom["legal/verification"]),
          verified: Boolean(datom["legal/verified"]),
          establishedDate: asString(datom["legal/established-date"]),
          retrievedAt: asString(datom["legal/retrieved-at"]),
          summary: asString(datom["legal/summary"]),
          topic: asString(datom["legal/topic"]),
        }),
      );
    } else if (kind === "verdict") {
      verdictIdx += 1;
      const modeKind = asString(datom["legal/mode-kind"]);
      const mode = asString(datom["legal/mode"]);
      const verdictId = `${jurisdiction}:${modeKind}:${mode}:${verdictIdx}`;
      const basis = asString(datom["legal/basis"]);
      const primaryRuleId = basis.split(/\s+/).find(Boolean) ?? "";
      store.objects.JurisdictionVerdict.set(
        verdictId,
        makeObjectRecord("JurisdictionVerdict", verdictId, mode, {
          verdictId,
          jurisdiction,
          ruleId: primaryRuleId,
          modeKind,
          mode,
          verdict: asString(datom["legal/verdict"]),
          basis,
          basisCount: typeof datom["legal/basis-count"] === "number" ? datom["legal/basis-count"] : 0,
          condition: asString(datom["legal/condition"]),
        }),
      );
    } else if (kind === "known-gap") {
      const gap = asString(datom["legal/gap"]);
      if (jurisdiction && gap) {
        const list = store.knownGaps.get(jurisdiction) ?? [];
        list.push(gap);
        store.knownGaps.set(jurisdiction, list);
      }
    }
  }

  const seedStats: SeedStats = {
    blueprintId: asString(blueprint["itonami.blueprint/id"]),
    isicRev5: asString(blueprint["itonami.blueprint/isic-rev5"]),
    schemaAttributeCount,
    jurisdictionCount: store.objects.LegalJurisdiction.size,
    ruleCount: store.objects.JurisdictionRule.size,
    verdictCount: store.objects.JurisdictionVerdict.size,
    revenuePolicyCount: store.objects.RevenueGatePolicy.size,
    permittedRevenueModels,
    refusedRevenueModels,
  };

  return { store, seedStats };
}

function validateCaseFields(
  params: Record<string, unknown>,
  store: RuntimeStore,
  requireAll: boolean,
): ValidationFailure[] {
  const failures: ValidationFailure[] = [];

  if (requireAll || params.caseId !== undefined) {
    const caseId = asString(params.caseId).trim();
    if (!caseId) {
      failures.push({
        code: "case-id-required",
        parameter: "caseId",
        message: "caseId is required",
      });
    }
  }

  if (requireAll || params.jurisdiction !== undefined) {
    const jurisdiction = asString(params.jurisdiction).trim();
    if (!jurisdiction || !store.objects.LegalJurisdiction.has(jurisdiction)) {
      failures.push({
        code: "jurisdiction-uncatalogued-fail-closed",
        parameter: "jurisdiction",
        message: `Jurisdiction ${JSON.stringify(jurisdiction)} is not in the catalogued 15-jurisdiction fact catalog (fail-closed refusal)`,
      });
    }
  }

  if (requireAll || params.revenueModelCode !== undefined) {
    const rawRev = asString(params.revenueModelCode).trim();
    const normalized = normalizeRevenueModelCode(rawRev);
    const policy = store.objects.RevenueGatePolicy.get(`policy:${normalized}`);
    if (
      !normalized ||
      REFUSED_REVENUE_MODELS.has(normalized) ||
      !policy ||
      policy.permittedByDesign !== true
    ) {
      failures.push({
        code: "revenue-model-refused-by-design",
        parameter: "revenueModelCode",
        message: `Revenue model ${JSON.stringify(rawRev)} is refused by design (referral-fee-free invariant)`,
      });
    }
  }

  if (requireAll || params.egressPermitted !== undefined) {
    if (params.egressPermitted !== false) {
      failures.push({
        code: "green-cross-egress-refused",
        parameter: "egressPermitted",
        message: "Green-Cross Security (ADR-2608130100) requires egressPermitted=false by default",
      });
    }
  }

  if (requireAll || params.credentialCardRef !== undefined) {
    const credRef = params.credentialCardRef;
    if (typeof credRef !== "string" || isRawSecretMaterial(credRef) || !isValidCredentialCardRef(credRef)) {
      failures.push({
        code: "credential-card-raw-secret-refused",
        parameter: "credentialCardRef",
        message:
          "Credential Cards (ADR-0093) require a credcard:<ref> identifier; raw secrets, tokens, or keys are forbidden",
      });
    }
  }

  if (requireAll) {
    if (!asString(params.documentType).trim()) {
      failures.push({
        code: "document-type-required",
        parameter: "documentType",
        message: "documentType is required",
      });
    }
    if (!asString(params.serviceMode).trim()) {
      failures.push({
        code: "service-mode-required",
        parameter: "serviceMode",
        message: "serviceMode is required",
      });
    }
  }

  // Parity with admissibility.cljk + governor.cljk:
  // 1) Jurisdiction verdict + matter-bound/expiry-bound AnkenShomei (B10-6910-N01)
  const jurisdiction = asString(params.jurisdiction).trim();
  const caseId = asString(params.caseId).trim();
  const serviceMode = normalizeModeCode(asString(params.serviceMode));
  const revenueModelCode = normalizeRevenueModelCode(asString(params.revenueModelCode));
  const shomeiId = asString(params.shomeiId).trim();
  const evaluatedAt = asString(params.evaluatedAt).trim();

  if (jurisdiction && serviceMode) {
    failures.push(
      ...validateShomeiForMode(jurisdiction, caseId, "service", serviceMode, shomeiId, evaluatedAt, store),
    );
  }
  if (jurisdiction && revenueModelCode && !REFUSED_REVENUE_MODELS.has(revenueModelCode)) {
    failures.push(
      ...validateShomeiForMode(
        jurisdiction,
        caseId,
        "revenue",
        revenueModelCode,
        shomeiId,
        evaluatedAt,
        store,
      ),
    );
  }

  // 2) S42.9.27 disciplinary revocation/suspension immediate HOLD (N03)
  failures.push(
    ...validateChokaiShikko(
      asString(params.chokaiJotai),
      asString(params.chokaiKokuchiAt),
      evaluatedAt,
    ),
  );

  // 3) External verification failure fail-closed (004)
  failures.push(...validateGaibuKensho(asString(params.gaibuKenshoJotai)));

  // 4) known-gaps freshness SLA check (005)
  if (params.knownGapsSlaMaxNichi !== undefined && params.knownGapsSlaMaxNichi !== null) {
    failures.push(
      ...validateSendoSla(jurisdiction, evaluatedAt, Number(params.knownGapsSlaMaxNichi), store),
    );
  }

  // 5) 6-role Japanese romaji ethical-wall & exclusive-practice check
  const yakuwari = asString(params.yakuwari).trim();
  if (params.yakuwari !== undefined && yakuwari !== "") {
    failures.push(
      ...validateRinriShohekiParams({
        yakuwari,
        serviceMode,
        disputeArisen: Boolean(params.disputeArisen),
      }),
    );
  }

  // 6) N04 dispute containment: disputeArisen=true requires lawyer-reviewed/inhouse-reviewed or licensed handoff
  if (
    params.disputeArisen === true &&
    serviceMode !== "" &&
    serviceMode !== "mode/lawyer-reviewed" &&
    serviceMode !== "mode/inhouse-reviewed"
  ) {
    const hasVerifiedHandoff = [...store.objects.LicensedLawyerHandoff.values()].some(
      (h) => h.caseId === caseId && h.licenseVerified === true,
    );
    if (!hasVerifiedHandoff) {
      failures.push({
        code: "no-licensed-reviewer",
        parameter: "disputeArisen",
        message: "N04 dispute containment: disputed matter requires a verified licensed reviewer",
      });
    }
  }

  return failures;
}

function validateAndApplyAction(
  actionApiName: string,
  params: Record<string, unknown>,
  mode: string,
  store: RuntimeStore,
): {
  validation: ReturnType<typeof makeValidationResponse>;
  edits?: {
    type: "edits";
    edits: Array<Record<string, unknown>>;
    addedObjectCount: number;
    modifiedObjectsCount: number;
    deletedObjectsCount: number;
    addedLinksCount: number;
    deletedLinksCount: number;
  };
} {
  const failures: ValidationFailure[] = [];
  let mutation: (() => { objectType: string; primaryKey: string; editType: "addObject" | "modifyObject" }) | null =
    null;

  switch (actionApiName) {
    case "create-legal-support-case": {
      failures.push(...validateCaseFields(params, store, true));
      const caseId = asString(params.caseId).trim();
      const revenueModelCode = normalizeRevenueModelCode(asString(params.revenueModelCode));
      const revenuePolicyId = asString(params.revenuePolicyId).trim() || `policy:${revenueModelCode}`;
      if (failures.length === 0) {
        mutation = () => {
          store.objects.LegalSupportCase.set(
            caseId,
            makeObjectRecord("LegalSupportCase", caseId, caseId, {
              caseId,
              jurisdiction: asString(params.jurisdiction).trim(),
              documentType: asString(params.documentType).trim(),
              serviceMode: normalizeModeCode(asString(params.serviceMode)),
              revenuePolicyId,
              revenueModelCode,
              disputeArisen: Boolean(params.disputeArisen),
              egressPermitted: false,
              credentialCardRef: asString(params.credentialCardRef).trim(),
              status: asString(params.status).trim() || "proposed",
              yakuwari: asString(params.yakuwari).trim(),
              shomeiId: asString(params.shomeiId).trim(),
              evaluatedAt: asString(params.evaluatedAt).trim(),
              chokaiJotai: asString(params.chokaiJotai).trim() || "seijo",
              chokaiKokuchiAt: asString(params.chokaiKokuchiAt).trim(),
              gaibuKenshoJotai: asString(params.gaibuKenshoJotai).trim(),
              knownGapsSlaMaxNichi:
                typeof params.knownGapsSlaMaxNichi === "number"
                  ? params.knownGapsSlaMaxNichi
                  : undefined,
            }),
          );
          return { objectType: "LegalSupportCase", primaryKey: caseId, editType: "addObject" };
        };
      }
      break;
    }

    case "modify-legal-support-case": {
      const targetKey = asString(
        params.objectToModifyParameter ?? params.LegalSupportCase ?? params.caseId,
      ).trim();
      const existing = store.objects.LegalSupportCase.get(targetKey);
      if (!existing) {
        failures.push({
          code: "case-not-found",
          parameter: "objectToModifyParameter",
          message: `LegalSupportCase ${JSON.stringify(targetKey)} does not exist`,
        });
      }
      const merged = existing
        ? {
            ...existing,
            ...Object.fromEntries(
              Object.entries(params).filter(
                ([k, v]) => k !== "LegalSupportCase" && k !== "objectToModifyParameter" && v !== undefined,
              ),
            ),
            caseId: targetKey,
          }
        : params;
      failures.push(...validateCaseFields(merged, store, false));
      if (failures.length === 0 && existing) {
        mutation = () => {
          const updated = {
            ...merged,
            __apiName: "LegalSupportCase",
            __primaryKey: targetKey,
            __title: targetKey,
          };
          store.objects.LegalSupportCase.set(targetKey, updated);
          return {
            objectType: "LegalSupportCase",
            primaryKey: targetKey,
            editType: "modifyObject",
          };
        };
      }
      break;
    }

    case "create-document-assembly-draft": {
      const draftId = asString(params.draftId).trim();
      const caseId = asString(params.caseId).trim();
      const templateCode = asString(params.templateCode).trim();
      const assembledBy = asString(params.assembledBy).trim();
      const effectMode = asString(params.effectMode).trim() || "propose";
      if (!draftId) {
        failures.push({ code: "draft-id-required", parameter: "draftId", message: "draftId is required" });
      }
      if (!caseId || !store.objects.LegalSupportCase.has(caseId)) {
        failures.push({
          code: "case-not-found",
          parameter: "caseId",
          message: `Referenced LegalSupportCase ${JSON.stringify(caseId)} not found`,
        });
      }
      if (!templateCode) {
        failures.push({
          code: "template-code-required",
          parameter: "templateCode",
          message: "templateCode is required",
        });
      }
      if (!assembledBy) {
        failures.push({
          code: "assembled-by-required",
          parameter: "assembledBy",
          message: "assembledBy is required",
        });
      }
      if (effectMode !== "propose") {
        failures.push({
          code: "no-actuation-effect-must-be-propose",
          parameter: "effectMode",
          message: "LegalSupportGovernor hard invariant: effectMode must strictly be 'propose'",
        });
      }
      if (failures.length === 0) {
        mutation = () => {
          store.objects.DocumentAssemblyDraft.set(
            draftId,
            makeObjectRecord("DocumentAssemblyDraft", draftId, templateCode, {
              draftId,
              caseId,
              templateCode,
              assembledBy,
              effectMode: "propose",
              readyForLawyerReview: Boolean(params.readyForLawyerReview),
            }),
          );
          return { objectType: "DocumentAssemblyDraft", primaryKey: draftId, editType: "addObject" };
        };
      }
      break;
    }

    case "create-licensed-lawyer-handoff": {
      const handoffId = asString(params.handoffId).trim();
      const caseId = asString(params.caseId).trim();
      const targetCase = store.objects.LegalSupportCase.get(caseId);
      const userSelectedLawyerId = asString(params.userSelectedLawyerId).trim();
      const lawyerJurisdiction = asString(params.lawyerJurisdiction).trim();
      const honninSentakuShoko = asString(params.honninSentakuShoko).trim();
      const chokaiJotai = asString(params.chokaiJotai).trim();
      const chokaiKokuchiAt = asString(params.chokaiKokuchiAt).trim();
      const gaibuKenshoJotai = asString(params.gaibuKenshoJotai).trim();
      const evaluatedAt = asString(params.evaluatedAt).trim();
      if (!handoffId) {
        failures.push({
          code: "handoff-id-required",
          parameter: "handoffId",
          message: "handoffId is required",
        });
      }
      if (!targetCase) {
        failures.push({
          code: "case-not-found",
          parameter: "caseId",
          message: `Referenced LegalSupportCase ${JSON.stringify(caseId)} not found`,
        });
      }
      if (!userSelectedLawyerId) {
        failures.push({
          code: "adr-o1-d9-user-selected-lawyer-required",
          parameter: "userSelectedLawyerId",
          message: "ADR O1/D9 requires an explicit user-selected lawyer identifier",
        });
      }
      if (!honninSentakuShoko) {
        failures.push({
          code: "d9-honnin-sentaku-fubi",
          parameter: "honninSentakuShoko",
          message: "B10-6910-001 (D9) requires non-empty user-selected lawyer evidence (honninSentakuShoko)",
        });
      }
      if (params.kohoSuisenNashi !== true) {
        failures.push({
          code: "d9-koho-suisen-kyohi",
          parameter: "kohoSuisenNashi",
          message: "B10-6910-001 (D9) requires kohoSuisenNashi=true (no candidate ranking or recommendation)",
        });
      }
      if (params.mukakoSoshin !== true) {
        failures.push({
          code: "d9-mukako-soshin-ihan",
          parameter: "mukakoSoshin",
          message: "B10-6910-001 (D9) requires unmodified transmission (mukakoSoshin=true)",
        });
      }
      if (params.userConsentRecorded !== true) {
        failures.push({
          code: "adr-o1-d9-user-consent-required",
          parameter: "userConsentRecorded",
          message: "ADR O1/D9 requires explicit per-operation user consent (userConsentRecorded=true)",
        });
      }
      if (params.referralFeeTaken !== false) {
        failures.push({
          code: "referral-fee-strictly-prohibited",
          parameter: "referralFeeTaken",
          message: "referralFeeTaken must strictly be false in every jurisdiction",
        });
      }
      const targetJurisdiction = targetCase ? asString(targetCase.jurisdiction) : lawyerJurisdiction;
      if ((targetJurisdiction === "JPN" || params.o9JimushoNaiGentei === false) && params.o9JimushoNaiGentei !== true) {
        failures.push({
          code: "d9-jpn-o9-jimusho-gai-ihan",
          parameter: "o9JimushoNaiGentei",
          message: "B10-6910-001 (JPN O9) requires firm-internal boundary (o9JimushoNaiGentei=true)",
        });
      }
      if (params.licenseVerified !== true) {
        failures.push({
          code: "licensed-reviewer-unverified",
          parameter: "licenseVerified",
          message: "Assigned lawyer must pass licence verification (:req/licence-verified)",
        });
      }
      if (targetCase && lawyerJurisdiction !== asString(targetCase.jurisdiction)) {
        failures.push({
          code: "licensed-reviewer-jurisdiction-mismatch",
          parameter: "lawyerJurisdiction",
          message: `Lawyer jurisdiction ${JSON.stringify(lawyerJurisdiction)} must match case jurisdiction ${JSON.stringify(targetCase.jurisdiction)} (:req/same-jurisdiction)`,
        });
      }
      failures.push(...validateChokaiShikko(chokaiJotai, chokaiKokuchiAt, evaluatedAt));
      failures.push(...validateGaibuKensho(gaibuKenshoJotai));
      if (failures.length === 0) {
        mutation = () => {
          store.objects.LicensedLawyerHandoff.set(
            handoffId,
            makeObjectRecord("LicensedLawyerHandoff", handoffId, handoffId, {
              handoffId,
              caseId,
              userSelectedLawyerId,
              lawyerJurisdiction,
              licenseVerified: true,
              userConsentRecorded: true,
              amendmentStatus: asString(params.amendmentStatus).trim() || "pending-lawyer-amendment",
              referralFeeTaken: false,
              honninSentakuShoko,
              kohoSuisenNashi: true,
              mukakoSoshin: true,
              o9JimushoNaiGentei: params.o9JimushoNaiGentei === true,
              chokaiJotai: chokaiJotai || "seijo",
              chokaiKokuchiAt,
              gaibuKenshoJotai: gaibuKenshoJotai || "verified",
              evaluatedAt,
            }),
          );
          return {
            objectType: "LicensedLawyerHandoff",
            primaryKey: handoffId,
            editType: "addObject",
          };
        };
      }
      break;
    }

    case "create-anken-shomei": {
      const shomeiId = asString(params.shomeiId).trim();
      const caseId = asString(params.caseId).trim();
      const jurisdiction = asString(params.jurisdiction).trim();
      const shomeiKind = asString(params.shomeiKind).trim();
      const modeCode = normalizeModeCode(asString(params.mode));
      const attestedAt = asString(params.attestedAt).trim();
      const expiresAt = asString(params.expiresAt).trim();

      if (!shomeiId) {
        failures.push({ code: "shomei-id-required", parameter: "shomeiId", message: "shomeiId is required" });
      }
      if (/^\[.*\]$/.test(shomeiId) || /^\[.*\]$/.test(modeCode)) {
        failures.push({
          code: "shomei-hadaka-tuple-kyohi",
          parameter: "shomeiId",
          message: "Bare tuple attestations are rejected fail-closed",
        });
      }
      if (!caseId) {
        failures.push({
          code: "shomei-keishiki-fubi",
          parameter: "caseId",
          message: "B10-6910-N01 requires matter-bound caseId on AnkenShomei",
        });
      }
      if (!jurisdiction || !store.objects.LegalJurisdiction.has(jurisdiction)) {
        failures.push({
          code: "jurisdiction-uncatalogued-fail-closed",
          parameter: "jurisdiction",
          message: `Jurisdiction ${JSON.stringify(jurisdiction)} is not catalogued`,
        });
      }
      if (shomeiKind !== "service" && shomeiKind !== "revenue") {
        failures.push({
          code: "shomei-keishiki-fubi",
          parameter: "shomeiKind",
          message: "shomeiKind must be 'service' or 'revenue'",
        });
      }
      const attestedMs = parseIso8601Ms(attestedAt);
      const expiresMs = parseIso8601Ms(expiresAt);
      if (attestedMs === null || expiresMs === null || attestedMs > expiresMs) {
        failures.push({
          code: "shomei-keishiki-fubi",
          parameter: "expiresAt",
          message: "Valid ISO-8601 attestedAt <= expiresAt window is required",
        });
      }
      if (
        jurisdiction &&
        store.objects.LegalJurisdiction.has(jurisdiction) &&
        (shomeiKind === "service" || shomeiKind === "revenue")
      ) {
        const verdictRow = findVerdict(store, jurisdiction, shomeiKind, modeCode);
        const verdict = asString(verdictRow?.verdict);
        if (verdict !== "conditional") {
          failures.push({
            code: "shomei-conditional-only",
            parameter: "mode",
            message: `AnkenShomei may only unlock 'conditional' verdicts; (${jurisdiction}, ${shomeiKind}, ${modeCode}) is ${JSON.stringify(verdict || "uncovered")}`,
          });
        }
      }
      if (failures.length === 0) {
        mutation = () => {
          store.objects.AnkenShomei.set(
            shomeiId,
            makeObjectRecord("AnkenShomei", shomeiId, shomeiId, {
              shomeiId,
              caseId,
              jurisdiction,
              shomeiKind,
              mode: modeCode,
              attestedAt,
              expiresAt,
              status: asString(params.status).trim() || "active",
            }),
          );
          return { objectType: "AnkenShomei", primaryKey: shomeiId, editType: "addObject" };
        };
      }
      break;
    }

    case "create-rinri-shoheki-kensa": {
      const kensaId = asString(params.kensaId).trim();
      const caseId = asString(params.caseId).trim();
      const yakuwari = asString(params.yakuwari).trim();
      const taishoYakuwari = asString(params.taishoYakuwari).trim();
      const kenmuYakuwari = asString(params.kenmuYakuwari).trim();
      const dokusenKoi = asString(params.dokusenKoi).trim();
      const serviceMode = normalizeModeCode(asString(params.serviceMode));
      const jimushoId = asString(params.jimushoId).trim();
      const taishoJimushoId = asString(params.taishoJimushoId).trim();
      const recordedAt = asString(params.recordedAt).trim();

      if (!kensaId) {
        failures.push({ code: "kensa-id-required", parameter: "kensaId", message: "kensaId is required" });
      }
      if (!caseId || !store.objects.LegalSupportCase.has(caseId)) {
        failures.push({
          code: "case-not-found",
          parameter: "caseId",
          message: `Referenced LegalSupportCase ${JSON.stringify(caseId)} not found`,
        });
      }
      if (!recordedAt || parseIso8601Ms(recordedAt) === null) {
        failures.push({
          code: "recorded-at-required",
          parameter: "recordedAt",
          message: "Valid ISO-8601 recordedAt timestamp is required",
        });
      }
      failures.push(
        ...validateRinriShohekiParams({
          yakuwari,
          taishoYakuwari,
          kenmuYakuwari,
          dokusenKoi,
          serviceMode,
          disputeArisen: Boolean(params.disputeArisen),
          jimushoId,
          taishoJimushoId,
          aitegataKanyo: Boolean(params.aitegataKanyo),
          kakuriTaisho: Boolean(params.kakuriTaisho),
          eachOperationDoi: params.eachOperationDoi === true,
        }),
      );
      if (failures.length === 0) {
        mutation = () => {
          store.objects.RinriShohekiKensa.set(
            kensaId,
            makeObjectRecord("RinriShohekiKensa", kensaId, yakuwari, {
              kensaId,
              caseId,
              yakuwari,
              taishoYakuwari,
              kenmuYakuwari,
              dokusenKoi,
              serviceMode,
              disputeArisen: Boolean(params.disputeArisen),
              jimushoId,
              taishoJimushoId,
              aitegataKanyo: Boolean(params.aitegataKanyo),
              kakuriTaisho: Boolean(params.kakuriTaisho),
              eachOperationDoi: params.eachOperationDoi === true,
              recordedAt,
            }),
          );
          return { objectType: "RinriShohekiKensa", primaryKey: kensaId, editType: "addObject" };
        };
      }
      break;
    }

    case "record-governor-decision-receipt": {
      const receiptId = asString(params.receiptId).trim();
      const caseId = asString(params.caseId).trim();
      const actorKind = asString(params.actorKind).trim();
      const decision = asString(params.decision).trim();
      const recordedAt = asString(params.recordedAt).trim();
      if (!receiptId) {
        failures.push({
          code: "receipt-id-required",
          parameter: "receiptId",
          message: "receiptId is required",
        });
      }
      if (!caseId || !store.objects.LegalSupportCase.has(caseId)) {
        failures.push({
          code: "case-not-found",
          parameter: "caseId",
          message: `Referenced LegalSupportCase ${JSON.stringify(caseId)} not found`,
        });
      }
      if (!VALID_ACTOR_KINDS.has(actorKind)) {
        failures.push({
          code: "invalid-actor-kind",
          parameter: "actorKind",
          message: "actorKind must be LegalSupportAdvisor or LegalSupportGovernor",
        });
      }
      if (!decision) {
        failures.push({
          code: "decision-required",
          parameter: "decision",
          message: "decision is required",
        });
      }
      if (params.egressPermitted !== false) {
        failures.push({
          code: "green-cross-egress-refused",
          parameter: "egressPermitted",
          message: "Green-Cross Security requires egressPermitted=false on governor receipts",
        });
      }
      if (!recordedAt) {
        failures.push({
          code: "recorded-at-required",
          parameter: "recordedAt",
          message: "recordedAt ISO-8601 timestamp is required",
        });
      }
      if (failures.length === 0) {
        mutation = () => {
          store.objects.GovernorDecisionReceipt.set(
            receiptId,
            makeObjectRecord("GovernorDecisionReceipt", receiptId, decision, {
              receiptId,
              caseId,
              actorKind,
              decision,
              egressPermitted: false,
              citations: asString(params.citations),
              recordedAt,
            }),
          );
          return {
            objectType: "GovernorDecisionReceipt",
            primaryKey: receiptId,
            editType: "addObject",
          };
        };
      }
      break;
    }

    case "create-jurisdiction-rule": {
      const ruleId = asString(params.ruleId).trim();
      const jurisdiction = asString(params.jurisdiction).trim();
      if (!ruleId) {
        failures.push({ code: "rule-id-required", parameter: "ruleId", message: "ruleId is required" });
      }
      if (!store.objects.LegalJurisdiction.has(jurisdiction)) {
        failures.push({
          code: "jurisdiction-uncatalogued-fail-closed",
          parameter: "jurisdiction",
          message: `Jurisdiction ${JSON.stringify(jurisdiction)} is not catalogued`,
        });
      }
      if (failures.length === 0) {
        mutation = () => {
          const ruleTitle = asString(params.ruleTitle).trim() || ruleId;
          store.objects.JurisdictionRule.set(
            ruleId,
            makeObjectRecord("JurisdictionRule", ruleId, ruleTitle, {
              ruleId,
              jurisdiction,
              ruleTitle,
              instrument: asString(params.instrument),
              verification: asString(params.verification),
              verified: Boolean(params.verified),
              establishedDate: asString(params.establishedDate),
              retrievedAt: asString(params.retrievedAt),
              summary: asString(params.summary),
              topic: asString(params.topic),
            }),
          );
          return { objectType: "JurisdictionRule", primaryKey: ruleId, editType: "addObject" };
        };
      }
      break;
    }

    case "create-jurisdiction-verdict": {
      const verdictId = asString(params.verdictId).trim();
      const jurisdiction = asString(params.jurisdiction).trim();
      const verdict = asString(params.verdict).trim();
      if (!verdictId) {
        failures.push({
          code: "verdict-id-required",
          parameter: "verdictId",
          message: "verdictId is required",
        });
      }
      if (!store.objects.LegalJurisdiction.has(jurisdiction)) {
        failures.push({
          code: "jurisdiction-uncatalogued-fail-closed",
          parameter: "jurisdiction",
          message: `Jurisdiction ${JSON.stringify(jurisdiction)} is not catalogued`,
        });
      }
      if (!VALID_VERDICTS.has(verdict)) {
        failures.push({
          code: "invalid-verdict",
          parameter: "verdict",
          message: `Verdict must be one of admissible|conditional|prohibited|unsettled`,
        });
      }
      if (failures.length === 0) {
        mutation = () => {
          const modeName = asString(params.mode).trim();
          store.objects.JurisdictionVerdict.set(
            verdictId,
            makeObjectRecord("JurisdictionVerdict", verdictId, modeName, {
              verdictId,
              jurisdiction,
              ruleId: asString(params.ruleId),
              modeKind: asString(params.modeKind),
              mode: modeName,
              verdict,
              basis: asString(params.basis),
              basisCount: typeof params.basisCount === "number" ? params.basisCount : 0,
              condition: asString(params.condition),
            }),
          );
          return {
            objectType: "JurisdictionVerdict",
            primaryKey: verdictId,
            editType: "addObject",
          };
        };
      }
      break;
    }

    case "create-revenue-gate-policy": {
      const policyId = asString(params.policyId).trim();
      const revenueModelCode = normalizeRevenueModelCode(asString(params.revenueModelCode));
      if (!policyId) {
        failures.push({
          code: "policy-id-required",
          parameter: "policyId",
          message: "policyId is required",
        });
      }
      if (REFUSED_REVENUE_MODELS.has(revenueModelCode) && params.permittedByDesign === true) {
        failures.push({
          code: "revenue-model-refused-by-design",
          parameter: "permittedByDesign",
          message: `Cannot permit ${revenueModelCode} (refused by design across all jurisdictions)`,
        });
      }
      if (failures.length === 0) {
        mutation = () => {
          store.objects.RevenueGatePolicy.set(
            policyId,
            makeObjectRecord("RevenueGatePolicy", policyId, revenueModelCode, {
              policyId,
              revenueModelCode,
              permittedByDesign: Boolean(params.permittedByDesign),
              rationale: asString(params.rationale),
            }),
          );
          return { objectType: "RevenueGatePolicy", primaryKey: policyId, editType: "addObject" };
        };
      }
      break;
    }

    default:
      failures.push({
        code: "unknown-action",
        message: `Unhandled action ${actionApiName}`,
      });
  }

  const validation = makeValidationResponse(failures);
  if (failures.length > 0 || mode === "VALIDATE_ONLY" || !mutation) {
    return { validation };
  }

  const applied = mutation();
  return {
    validation,
    edits: {
      type: "edits",
      edits: [
        {
          type: applied.editType,
          primaryKey: applied.primaryKey,
          objectType: applied.objectType,
        },
      ],
      addedObjectCount: applied.editType === "addObject" ? 1 : 0,
      modifiedObjectsCount: applied.editType === "modifyObject" ? 1 : 0,
      deletedObjectsCount: 0,
      addedLinksCount: 0,
      deletedLinksCount: 0,
    },
  };
}

export async function createLegalSupportRuntime(
  repoRoot: string = defaultRepoRoot,
): Promise<LegalSupportRuntime> {
  const { store, seedStats } = await loadSeedData(repoRoot);
  const rawOntology = await readFile(join(repoRoot, "osdk/ontology.json"), "utf8");
  const { ontology } = JSON.parse(rawOntology) as { ontology: OntologyIr };
  const metadata = OntologyIrToFullMetadataConverter.getFullMetadataFromIr(
    structuredClone(ontology),
  );
  metadata.ontology = {
    ...metadata.ontology,
    rid: ONTOLOGY_RID,
    apiName: ONTOLOGY_API_NAME,
    displayName: ONTOLOGY_DISPLAY_NAME,
    description: ONTOLOGY_DESCRIPTION,
  };

  const requests: RecordedOsdkRequest[] = [];
  const json = (data: unknown, status = 200): Response =>
    new Response(JSON.stringify(data), {
      status,
      headers: { "content-type": "application/json" },
    });

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl = input instanceof Request ? input.url : String(input);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const body = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, pathname, body });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return json({
        data: [
          {
            apiName: ONTOLOGY_API_NAME,
            rid: ONTOLOGY_RID,
            displayName: ONTOLOGY_DISPLAY_NAME,
          },
        ],
      });
    }

    const objectTypePrefix = `/api/v2/ontologies/${ONTOLOGY_RID}/objectTypes/`;
    if (method === "GET" && pathname.startsWith(objectTypePrefix) && pathname.endsWith("/fullMetadata")) {
      const apiName = pathname.slice(objectTypePrefix.length, -"/fullMetadata".length);
      const objMeta = metadata.objectTypes[apiName];
      if (!objMeta) {
        return json({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound", apiName }, 404);
      }
      return json(objMeta);
    }

    const actionTypePrefix = `/api/v2/ontologies/${ONTOLOGY_RID}/actionTypes/`;
    if (method === "GET" && pathname.startsWith(actionTypePrefix)) {
      const actionApiName = pathname.slice(actionTypePrefix.length);
      const actMeta = Object.values(metadata.actionTypes).find(
        (entry) => entry.apiName === actionApiName,
      );
      if (!actMeta) {
        return json({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound", actionApiName }, 404);
      }
      return json(actMeta);
    }

    const actionApplyPrefix = `/api/v2/ontologies/${ONTOLOGY_RID}/actions/`;
    if (method === "POST" && pathname.startsWith(actionApplyPrefix) && pathname.endsWith("/apply")) {
      const actionApiName = pathname.slice(actionApplyPrefix.length, -"/apply".length);
      const options = (body?.options ?? {}) as { mode?: string };
      const params = (body?.parameters ?? {}) as Record<string, unknown>;
      const mode = options.mode ?? "VALIDATE_AND_EXECUTE";
      return json(validateAndApplyAction(actionApiName, params, mode, store));
    }

    if (
      method === "POST" &&
      pathname === `/api/v2/ontologies/${ONTOLOGY_RID}/objectSets/loadObjects`
    ) {
      const objectSet = (body?.objectSet ?? {}) as {
        type?: string;
        objectType?: string;
        objectSet?: { objectType?: string };
        where?: { type?: string; field?: string; value?: unknown };
      };
      const objectType = objectSet.objectType ?? objectSet.objectSet?.objectType ?? "";
      const bucket = store.objects[objectType];
      let rows = bucket ? [...bucket.values()] : [];
      if (objectSet.where?.type === "eq" && objectSet.where.field) {
        const field = objectSet.where.field;
        const expected = objectSet.where.value;
        rows = rows.filter((row) => row[field] === expected);
      }
      return json({
        data: rows,
        nextPageToken: undefined,
        totalCount: String(rows.length),
      });
    }

    return json({ errorCode: "NOT_FOUND", errorName: "UnhandledFoundryRoute", pathname }, 404);
  };

  const client = createClient(
    "http://127.0.0.1:18910",
    ONTOLOGY_RID,
    async () => "in-process-osdk-token",
    undefined,
    fetchImpl,
  );

  return { client, store, requests, seedStats, metadata };
}
