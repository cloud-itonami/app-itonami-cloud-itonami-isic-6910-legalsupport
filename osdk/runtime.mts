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
    },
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
              serviceMode: asString(params.serviceMode).trim(),
              revenuePolicyId,
              revenueModelCode,
              disputeArisen: Boolean(params.disputeArisen),
              egressPermitted: false,
              credentialCardRef: asString(params.credentialCardRef).trim(),
              status: asString(params.status).trim() || "proposed",
            }),
          );
          return { objectType: "LegalSupportCase", primaryKey: caseId, editType: "addObject" };
        };
      }
      break;
    }

    case "modify-legal-support-case": {
      const targetKey = asString(params.LegalSupportCase ?? params.caseId).trim();
      const existing = store.objects.LegalSupportCase.get(targetKey);
      if (!existing) {
        failures.push({
          code: "case-not-found",
          parameter: "LegalSupportCase",
          message: `LegalSupportCase ${JSON.stringify(targetKey)} does not exist`,
        });
      }
      failures.push(...validateCaseFields(params, store, false));
      if (failures.length === 0 && existing) {
        mutation = () => {
          const updated = {
            ...existing,
            ...Object.fromEntries(
              Object.entries(params).filter(([k, v]) => k !== "LegalSupportCase" && v !== undefined),
            ),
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
