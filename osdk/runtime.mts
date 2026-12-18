import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient, type Client } from "@osdk/client";
import { readAll, type EdnMap } from "../app/scripts/edn.mts";
import {
  ACTION_BINDINGS,
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  OBJECT_TYPE_PRIMARY_KEYS,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  type ActionApiName,
  type ExecutionMode,
} from "./constants.mts";
import {
  type ValidationFailure,
  type JurisdictionCatalog,
  REFUSED_REVENUE_MODES,
  validateCaseAdmissibility,
  validateAnkenShomeiRecord,
  validateLawyerHandoffD9,
  validateRinriShohekiParams,
} from "./guards.mts";
import { $Actions, $Interfaces, $Objects, $ontologyRid } from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const defaultRepoRoot = join(osdkDir, "..");
const SECRET_PATTERNS = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\blin_api_[A-Za-z0-9_]{16,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----/,
];

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey",
  "private_key",
  "passphrase",
  "secret",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "authorization",
  "cookie",
]);

export { $Actions, $Interfaces, $Objects, $ontologyRid };

export interface ActionReceipt {
  readonly actionApiName: ActionApiName;
  readonly objectType: string;
  readonly primaryKeyValue: string;
  readonly executionMode: ExecutionMode;
  readonly validationDigest: string;
  readonly egressPermitted: boolean;
  readonly recordedAt: string;
}

export interface OsdkActionResult {
  readonly ok: boolean;
  readonly reason?: string;
  readonly failures?: readonly ValidationFailure[];
  readonly receipt?: ActionReceipt;
  readonly record?: Record<string, unknown>;
}

export function computeValidationDigest(payload: Record<string, unknown>): string {
  const sorted: Record<string, unknown> = {};
  for (const k of Object.keys(payload).sort()) {
    if (k !== "validationDigest" && k !== "executionMode") sorted[k] = payload[k];
  }
  return createHash("sha256").update(JSON.stringify(sorted)).digest("hex");
}

export function assertGreenCrossSafe(params: Record<string, unknown>): void {
  if (params.egressPermitted === true) {
    throw new Error(`Green-Cross violation (${GREEN_CROSS_ADR}): egressPermitted=true rejected fail-closed`);
  }
  for (const [k, v] of Object.entries(params)) {
    if (FORBIDDEN_CREDENTIAL_KEYS.has(k.toLowerCase())) {
      throw new Error(`Credential Cards violation (${CREDENTIAL_CARDS_ADR}): forbidden key "${k}"`);
    }
    if (typeof v === "string") {
      for (const re of SECRET_PATTERNS) {
        if (re.test(v)) {
          throw new Error(`Credential Cards violation (${CREDENTIAL_CARDS_ADR}): secret pattern in "${k}"`);
        }
      }
    }
  }
}

function loadJurisdictionCatalog(): JurisdictionCatalog {
  const datomsText = readFileSync(join(defaultRepoRoot, "data/jurisdiction-rules.datoms.edn"), "utf8");
  const forms = readAll(datomsText);
  const datoms = (Array.isArray(forms[0]) ? forms[0] : []) as EdnMap[];
  const jurisdictions = new Set<string>();
  const rulesById = new Map<string, { id: string; jurisdiction: string; retrievedAt?: string; verification?: string; bindingForce?: string }>();
  const rules = new Map<string, Array<{ id: string; jurisdiction: string; retrievedAt?: string }>>();
  const verdicts = new Map<string, { verdict: string }>();
  const knownGaps = new Map<string, string[]>();
  const rawVerdicts: Array<{ jurisdiction: string; modeKind: string; mode: string; verdict: string; basis: string[] }> = [];

  const asString = (value: unknown): string => (typeof value === "string" ? value : "");
  for (const datom of datoms) {
    const kind = asString(datom["legal/fact-kind"]);
    const jurisdiction = asString(datom["legal/jurisdiction"]);
    if (jurisdiction) jurisdictions.add(jurisdiction);
    if (kind === "rule") {
      const id = asString(datom["legal/rule-id"]);
      if (!id || !jurisdiction) continue;
      const retrievedAt = asString(datom["legal/retrieved-at"]);
      const rule = {
        id,
        jurisdiction,
        retrievedAt,
        verification: asString(datom["legal/verification"]),
        bindingForce: asString(datom["legal/binding-force"]),
      };
      rulesById.set(id, rule);
      const list = rules.get(jurisdiction) ?? [];
      list.push({ id, jurisdiction, retrievedAt });
      rules.set(jurisdiction, list);
    } else if (kind === "verdict") {
      const basis = asString(datom["legal/basis"]).split(/\s+/).filter(Boolean);
      rawVerdicts.push({
        jurisdiction,
        modeKind: asString(datom["legal/mode-kind"]),
        mode: asString(datom["legal/mode"]),
        verdict: asString(datom["legal/verdict"]),
        basis,
      });
    } else if (kind === "known-gap") {
      const gap = asString(datom["legal/gap"]);
      if (!jurisdiction || !gap) continue;
      const list = knownGaps.get(jurisdiction) ?? [];
      list.push(gap);
      knownGaps.set(jurisdiction, list);
    }
  }

  for (const row of rawVerdicts) {
    let verdict = row.verdict;
    if (verdict === "admissible") {
      const verified = row.basis.some((id) => {
        const rule = rulesById.get(id);
        return (
          rule !== undefined &&
          (rule.verification === "primary-source-read" || rule.verification === "official-url-retrieved") &&
          rule.bindingForce !== "model-only"
        );
      });
      if (!verified) verdict = "unsettled";
    }
    verdicts.set(`${row.jurisdiction}\u0000${row.modeKind}\u0000${row.mode}`, { verdict });
  }

  return { jurisdictions, verdicts, rules, knownGaps };
}

const jurisdictionCatalog = loadJurisdictionCatalog();

export function createDomainOsdkRuntime() {
  const stores = new Map<string, Map<string, Record<string, unknown>>>();
  for (const objectType of Object.keys(OBJECT_TYPE_PRIMARY_KEYS)) {
    stores.set(objectType, new Map());
  }
  const receipts: ActionReceipt[] = [];

  const localClient: Client = createClient("http://127.0.0.1:0", $ontologyRid, async () => "local-inprocess");

  const lookupShomei = (id: string) => stores.get("AnkenShomei")?.get(id);
  const lookupCase = (id: string) => stores.get("LegalSupportCase")?.get(id);

  function actionPrimaryKey(actionApiName: ActionApiName, params: Record<string, unknown>): string {
    if (actionApiName === "modify-legal-support-case") {
      return typeof params.objectToModifyParameter === "string" ? params.objectToModifyParameter : "";
    }
    return typeof params[ACTION_BINDINGS[actionApiName].primaryKey] === "string"
      ? String(params[ACTION_BINDINGS[actionApiName].primaryKey])
      : "";
  }

  function domainGuardFailures(actionApiName: ActionApiName, params: Record<string, unknown>): ValidationFailure[] {
    const primaryKey = actionPrimaryKey(actionApiName, params);
    switch (actionApiName) {
      case "create-licensed-lawyer-handoff": {
        const failures = validateLawyerHandoffD9(params);
        const caseId = String(params.caseId ?? "").trim();
        const targetCase = lookupCase(caseId);
        if (caseId && !targetCase) {
          failures.push({
            code: "case-not-found",
            parameter: "caseId",
            message: `Referenced LegalSupportCase ${JSON.stringify(caseId)} not found`,
          });
        }
        if (targetCase && String(params.targetJurisdiction ?? "").trim() !== String(targetCase.jurisdiction ?? "").trim()) {
          failures.push({
            code: "licensed-reviewer-jurisdiction-mismatch",
            parameter: "targetJurisdiction",
            message: `Lawyer jurisdiction ${JSON.stringify(params.targetJurisdiction)} must match case jurisdiction ${JSON.stringify(targetCase.jurisdiction)}`,
          });
        }
        return failures;
      }
      case "create-anken-shomei":
        return validateAnkenShomeiRecord(params, jurisdictionCatalog);
      case "create-rinri-shoheki-kensa": {
        const failures = validateRinriShohekiParams(params);
        const caseId = String(params.caseId ?? "").trim();
        if (!caseId || !lookupCase(caseId)) {
          failures.push({
            code: "case-not-found",
            parameter: "caseId",
            message: `Referenced LegalSupportCase ${JSON.stringify(caseId)} not found`,
          });
        }
        return failures;
      }
      case "create-legal-support-case":
        return validateCaseAdmissibility(jurisdictionCatalog, params, lookupShomei, true);
      case "modify-legal-support-case": {
        const existing = lookupCase(primaryKey);
        if (!existing) {
          return [{ code: "case-not-found", parameter: "objectToModifyParameter", message: `LegalSupportCase ${JSON.stringify(primaryKey)} does not exist` }];
        }
        const merged = { ...existing, ...params, entityId: primaryKey };
        const hasVerifiedHandoff = [...(stores.get("LicensedLawyerHandoff")?.values() ?? [])].some(
          (handoff) => handoff.caseId === primaryKey && handoff.licenseVerified === true,
        );
        return validateCaseAdmissibility(jurisdictionCatalog, merged, lookupShomei, false, hasVerifiedHandoff);
      }
      default:
        return [];
    }
  }

  function executeAction(
    actionApiName: ActionApiName,
    mode: ExecutionMode,
    params: Record<string, unknown>,
  ): OsdkActionResult {
    const binding = ACTION_BINDINGS[actionApiName];
    if (!binding) {
      return { ok: false, reason: `Unknown action: ${String(actionApiName)}` };
    }
    try {
      assertGreenCrossSafe(params);
    } catch (err) {
      return { ok: false, reason: err instanceof Error ? err.message : String(err) };
    }
    const pkVal = actionPrimaryKey(actionApiName, params);
    if (typeof pkVal !== "string" || !pkVal.trim()) {
      return { ok: false, reason: `Missing required primary key "${binding.primaryKey}"` };
    }
    const domainFailures = domainGuardFailures(actionApiName, params);
    if (domainFailures.length > 0) {
      return {
        ok: false,
        reason: `AWAI-4174 domain guard refused fail-closed: ${domainFailures.map((f) => f.code).join(", ")}`,
        failures: domainFailures,
      };
    }
    const expectedDigest = computeValidationDigest(params);
    if (typeof params.validationDigest === "string" && params.validationDigest.length > 0 && params.validationDigest !== expectedDigest) {
      return { ok: false, reason: "Validation digest mismatch between VALIDATE_ONLY and execute payload" };
    }

    const store = stores.get(binding.objectType);
    if (!store) {
      return { ok: false, reason: `Unregistered objectType store: ${binding.objectType}` };
    }
    if (actionApiName !== "modify-legal-support-case" && store.has(pkVal)) {
      return { ok: false, reason: `Duplicate ${binding.objectType} primary key: ${pkVal}` };
    }

    const receipt: ActionReceipt = {
      actionApiName,
      objectType: binding.objectType,
      primaryKeyValue: pkVal,
      executionMode: mode,
      validationDigest: expectedDigest,
      egressPermitted: false,
      recordedAt: new Date().toISOString(),
    };

    if (mode === "VALIDATE_ONLY") {
      return { ok: true, receipt };
    }

    const existing = actionApiName === "modify-legal-support-case" ? store.get(pkVal) : undefined;
    const storedParams = Object.fromEntries(Object.entries(params).filter(([key]) => key !== "objectToModifyParameter"));
    const record: Record<string, unknown> = {
      ...(existing ?? {}),
      ...storedParams,
      __apiName: binding.objectType,
      __primaryKey: pkVal,
      egressPermitted: false,
      executionMode: mode,
      validationDigest: expectedDigest,
      governanceStatus: "recorded",
      updatedAt: receipt.recordedAt,
    };
    store.set(pkVal, record);
    receipts.push(receipt);
    return { ok: true, receipt, record };
  }

  function listObjects(objectType: string): Array<Record<string, unknown>> {
    return Array.from(stores.get(objectType)?.values() ?? []);
  }

  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    sdkOntologyRid: $ontologyRid,
    namespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    reservedYataversePort: RESERVED_YATAVERSE_PORT,
    client: localClient,
    executeAction,
    listObjects,
    getReceipts: () => [...receipts],
  };
}

export function getSchemaSummary() {
  const ontPath = join(osdkDir, "ontology.json");
  const raw = JSON.parse(readFileSync(ontPath, "utf8")) as {
    ontology?: {
      objectTypes?: Record<string, unknown>;
      actionTypes?: Record<string, unknown>;
      linkTypes?: Record<string, unknown>;
      interfaceTypes?: Record<string, unknown>;
    };
    importedOntology?: {
      objectTypes?: Record<string, unknown>;
      interfaceTypes?: Record<string, unknown>;
    };
  };
  const ont = raw.ontology ?? {};
  const imp = raw.importedOntology ?? {};
  const linkEntries = Object.values(ont.linkTypes ?? {}) as Array<{
    linkType?: {
      definition?: {
        oneToMany?: {
          objectTypeRidOneSide?: string;
          objectTypeRidManySide?: string;
        };
      };
    };
  }>;
  const crossLinks = linkEntries
    .filter((entry) => {
      const oneObj = entry?.linkType?.definition?.oneToMany?.objectTypeRidOneSide ?? "";
      const manyObj = entry?.linkType?.definition?.oneToMany?.objectTypeRidManySide ?? "";
      return /^(gov|oac)./.test(oneObj) || /^(gov|oac)./.test(manyObj);
    })
    .map((entry) => entry?.linkType?.definition?.oneToMany?.objectTypeRidOneSide ?? "");
  const kotobaOacPath = join(osdkDir, "ontology.oac.kotoba");
  const docsManifestPath = join(osdkDir, "docs-manifest.oac.kotoba");
  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    ontologyNamespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    objectTypes: Object.keys(ont.objectTypes ?? {}),
    actionTypes: Object.keys(ont.actionTypes ?? {}),
    linkTypes: Object.keys(ont.linkTypes ?? {}),
    interfaceTypes: Object.keys(ont.interfaceTypes ?? {}),
    importedInterfaceTypes: Object.keys(imp.interfaceTypes ?? {}),
    importedObjectTypes: Object.keys(imp.objectTypes ?? {}),
    crossOntologyLinks: crossLinks,
    kotobaOacPresent: existsSync(kotobaOacPath),
    docsManifestPresent: existsSync(docsManifestPath),
    adrs: { greenCross: GREEN_CROSS_ADR, credentialCards: CREDENTIAL_CARDS_ADR },
    reservedYataversePort: RESERVED_YATAVERSE_PORT,
  };
}
