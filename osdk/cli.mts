// Typed Palantir OSDK CLI for cloud-itonami/app-itonami-cloud-itonami-isic-6910-legalsupport.
// Supports: `validate` and `stats`.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  computeSdkTreeSha256,
  listSdkTreeFiles,
  ONTOLOGY_API_NAME,
  ONTOLOGY_RID,
  sha256Hex,
  type SdkManifest,
} from "./generate-sdk.mts";
import { createLegalSupportRuntime } from "./runtime.mts";
import {
  $Actions,
  $Objects,
  $ontologyRid,
  createDocumentAssemblyDraft,
  createLegalSupportCase,
  createLicensedLawyerHandoff,
  GovernorDecisionReceipt,
  LegalJurisdiction,
  LegalSupportCase,
  LicensedLawyerHandoff,
  recordGovernorDecisionReceipt,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const repoRoot = resolve(osdkDir, "..");

async function loadManifest(): Promise<SdkManifest> {
  return JSON.parse(await readFile(join(osdkDir, "sdk-manifest.json"), "utf8")) as SdkManifest;
}

export async function runStats(): Promise<void> {
  const runtime = await createLegalSupportRuntime(repoRoot);
  const manifest = await loadManifest();
  console.log(
    JSON.stringify(
      {
        ontologyRid: ONTOLOGY_RID,
        ontologyApiName: ONTOLOGY_API_NAME,
        ontologySha256: manifest.ontologySha256,
        sdkTreeSha256: manifest.sdkTreeSha256,
        objectTypes: Object.keys($Objects).sort(),
        actionTypes: Object.keys($Actions).sort(),
        linkTypeCount: manifest.linkTypeCount,
        sdkFileCount: manifest.fileCount,
        seed: runtime.seedStats,
      },
      null,
      2,
    ),
  );
}

export async function runValidate(): Promise<void> {
  const rawOntology = await readFile(join(osdkDir, "ontology.json"), "utf8");
  const manifest = await loadManifest();
  const sdkFiles = await listSdkTreeFiles(join(osdkDir, "sdk"));

  assert.equal($ontologyRid, ONTOLOGY_RID);
  assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
  assert.equal(manifest.ontologySha256, sha256Hex(rawOntology));
  assert.equal(manifest.sdkTreeSha256, computeSdkTreeSha256(sdkFiles));
  assert.equal(manifest.fileCount, sdkFiles.length);

  const runtime = await createLegalSupportRuntime(repoRoot);
  assert.equal(runtime.seedStats.jurisdictionCount, 15, "blueprint.edn must seed 15 catalogued jurisdictions");
  assert.ok(runtime.seedStats.ruleCount > 0, "jurisdiction-rules.datoms.edn must seed rules");
  assert.ok(runtime.seedStats.verdictCount > 0, "jurisdiction-rules.datoms.edn must seed verdicts");
  assert.equal(runtime.seedStats.revenuePolicyCount, 6, "blueprint.edn must seed 6 revenue policies");

  const jurisdictions = await runtime.client(LegalJurisdiction).fetchPage();
  assert.equal(jurisdictions.data.length, 15);

  // Positive VALIDATE_ONLY -> VALIDATE_AND_EXECUTE flow
  const casePayload: createLegalSupportCase.Params = {
    caseId: "case:cli-validate:jpn-001",
    jurisdiction: "JPN",
    documentType: "nda-review-checklist",
    serviceMode: "mode/lawyer-reviewed",
    revenuePolicyId: "policy:revenue/law-firm-saas-license",
    revenueModelCode: "revenue/law-firm-saas-license",
    disputeArisen: false,
    egressPermitted: false,
    credentialCardRef: "credcard:awai-vm/legal-intake-jpn",
    status: "proposed",
  };
  const valCase = await runtime.client(createLegalSupportCase).applyAction(casePayload, {
    $validateOnly: true,
  });
  assert.equal(valCase.result, "VALID");

  const execCase = await runtime.client(createLegalSupportCase).applyAction(casePayload, {
    $returnEdits: true,
  });
  assert.equal(execCase.type, "edits");

  const draftRes = await runtime.client(createDocumentAssemblyDraft).applyAction(
    {
      draftId: "draft:cli-validate:001",
      caseId: casePayload.caseId,
      templateCode: "jpn-nda-v1",
      assembledBy: "LegalSupportAdvisor",
      effectMode: "propose",
      readyForLawyerReview: true,
    },
    { $returnEdits: true },
  );
  assert.equal(draftRes.type, "edits");

  const handoffRes = await runtime.client(createLicensedLawyerHandoff).applyAction(
    {
      handoffId: "handoff:cli-validate:001",
      caseId: casePayload.caseId,
      userSelectedLawyerId: "bengoshi:tokyo-12345",
      lawyerJurisdiction: "JPN",
      licenseVerified: true,
      userConsentRecorded: true,
      amendmentStatus: "lawyer-personally-amended",
      referralFeeTaken: false,
      honninSentakuShoko: "honnin-chokusetsu-nyuryoku:syn-001",
      kohoSuisenNashi: true,
      mukakoSoshin: true,
      o9JimushoNaiGentei: true,
      chokaiJotai: "seijo",
      gaibuKenshoJotai: "verified",
      evaluatedAt: "2026-12-15T00:00:00Z",
    },
    { $returnEdits: true },
  );
  assert.equal(handoffRes.type, "edits");

  const receiptRes = await runtime.client(recordGovernorDecisionReceipt).applyAction(
    {
      receiptId: "receipt:cli-validate:001",
      caseId: casePayload.caseId,
      actorKind: "LegalSupportGovernor",
      decision: "commit-proposed-draft",
      egressPermitted: false,
      citations: "jpn.moj-ai-contract-guideline-2023",
      recordedAt: "2026-12-12T00:00:00Z",
    },
    { $returnEdits: true },
  );
  assert.equal(receiptRes.type, "edits");

  // Negative fail-closed sanity checks
  const uncatalogued = await runtime.client(createLegalSupportCase).applyAction(
    { ...casePayload, caseId: "case:neg:xxx", jurisdiction: "XXX" },
    { $validateOnly: true },
  );
  assert.equal(uncatalogued.result, "INVALID");

  const referralFee = await runtime.client(createLegalSupportCase).applyAction(
    { ...casePayload, caseId: "case:neg:ref", revenueModelCode: ":revenue/per-referral-fee" },
    { $validateOnly: true },
  );
  assert.equal(referralFee.result, "INVALID");

  const rawSecret = await runtime.client(createLegalSupportCase).applyAction(
    { ...casePayload, caseId: "case:neg:secret", credentialCardRef: "sk-live-secret-token-9999" },
    { $validateOnly: true },
  );
  assert.equal(rawSecret.result, "INVALID");

  const casesPage = await runtime.client(LegalSupportCase).fetchPage();
  const handoffsPage = await runtime.client(LicensedLawyerHandoff).fetchPage();
  const receiptsPage = await runtime.client(GovernorDecisionReceipt).fetchPage();
  assert.equal(casesPage.data.length, 1);
  assert.equal(handoffsPage.data.length, 1);
  assert.equal(receiptsPage.data.length, 1);

  console.log(
    JSON.stringify(
      {
        ok: true,
        ontologyRid: ONTOLOGY_RID,
        ontologySha256: manifest.ontologySha256,
        sdkTreeSha256: manifest.sdkTreeSha256,
        objectTypeCount: manifest.objectTypeCount,
        linkTypeCount: manifest.linkTypeCount,
        actionTypeCount: manifest.actionTypeCount,
        seed: runtime.seedStats,
        validatedCases: casesPage.data.length,
        validatedHandoffs: handoffsPage.data.length,
        validatedReceipts: receiptsPage.data.length,
      },
      null,
      2,
    ),
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2] ?? "validate";
  if (cmd === "validate") {
    await runValidate();
  } else if (cmd === "stats") {
    await runStats();
  } else {
    console.error(`Usage: node osdk/cli.mts <validate|stats> (got ${JSON.stringify(cmd)})`);
    process.exit(1);
  }
}
