// Palantir Foundry OSDK runtime & fail-closed governance conformance suite
// for cloud-itonami/app-itonami-cloud-itonami-isic-6910-legalsupport.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, test } from "node:test";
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
  createRevenueGatePolicy,
  DocumentAssemblyDraft,
  GovernorDecisionReceipt,
  JurisdictionRule,
  JurisdictionVerdict,
  LegalJurisdiction,
  LegalSupportCase,
  LicensedLawyerHandoff,
  recordGovernorDecisionReceipt,
  RevenueGatePolicy,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const sdkDir = join(osdkDir, "sdk");

const EXPECTED_CATALOGUED_JURISDICTIONS = [
  "AUS",
  "BRA",
  "CAN-ON",
  "DEU",
  "FRA",
  "GBR",
  "IND",
  "JPN",
  "KOR",
  "NLD",
  "SGP",
  "USA",
  "USA-AZ",
  "USA-DC",
  "USA-UT",
];

describe("Palantir Foundry OSDK conformance (ISIC-6910 Legal Support)", () => {
  test("deterministic SDK manifest and export parity match committed ontology.json", async () => {
    const rawOntology = await readFile(join(osdkDir, "ontology.json"), "utf8");
    const manifest = JSON.parse(
      await readFile(join(osdkDir, "sdk-manifest.json"), "utf8"),
    ) as SdkManifest;
    const sdkFiles = await listSdkTreeFiles(sdkDir);
    const parsedOntology = JSON.parse(rawOntology) as {
      ontology: {
        objectTypes: Record<string, unknown>;
        actionTypes: Record<string, unknown>;
      };
    };

    assert.equal($ontologyRid, ONTOLOGY_RID);
    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.equal(manifest.ontologyApiName, ONTOLOGY_API_NAME);
    assert.equal(manifest.ontologySha256, sha256Hex(rawOntology));
    assert.equal(manifest.sdkTreeSha256, computeSdkTreeSha256(sdkFiles));
    assert.equal(manifest.fileCount, sdkFiles.length);
    assert.equal(manifest.files.length, sdkFiles.length);

    assert.equal(
      Object.keys($Objects).length,
      Object.keys(parsedOntology.ontology.objectTypes).length,
    );
    assert.equal(
      Object.keys($Actions).length,
      Object.keys(parsedOntology.ontology.actionTypes).length,
    );
    assert.equal(LegalJurisdiction.apiName, "LegalJurisdiction");
    assert.equal(LegalSupportCase.apiName, "LegalSupportCase");
    assert.equal(LicensedLawyerHandoff.apiName, "LicensedLawyerHandoff");
    assert.equal(GovernorDecisionReceipt.apiName, "GovernorDecisionReceipt");
    assert.equal(createLegalSupportCase.unsanitizedApiName, "create-legal-support-case");
    assert.equal(createLicensedLawyerHandoff.unsanitizedApiName, "create-licensed-lawyer-handoff");

    for (let i = 0; i < sdkFiles.length; i++) {
      assert.equal(manifest.files[i].path, `sdk/${sdkFiles[i].path}`);
      assert.equal(manifest.files[i].sha256, sha256Hex(sdkFiles[i].bytes));
    }
  });

  test("seeds all 15 catalogued jurisdictions, rules, verdicts, and revenue policies from canonical EDN", async () => {
    const runtime = await createLegalSupportRuntime();

    const jurisdictions = await runtime.client(LegalJurisdiction).fetchPage();
    const codes = jurisdictions.data.map((j) => j.jurisdictionCode).sort();
    assert.deepEqual(codes, EXPECTED_CATALOGUED_JURISDICTIONS);
    assert.ok(jurisdictions.data.every((j) => j.failClosedDefault === true));

    const rules = await runtime.client(JurisdictionRule).fetchPage();
    assert.ok(rules.data.length > 0, "rules seeded from data/jurisdiction-rules.datoms.edn");
    assert.ok(rules.data.some((r) => r.jurisdiction === "JPN"));

    const verdicts = await runtime.client(JurisdictionVerdict).fetchPage();
    assert.ok(verdicts.data.length > 0, "verdicts seeded from data/jurisdiction-rules.datoms.edn");
    assert.ok(
      verdicts.data.some(
        (v) => v.jurisdiction === "JPN" && v.mode === "mode/referral-placement" && v.verdict === "prohibited",
      ),
    );

    const policies = await runtime.client(RevenueGatePolicy).fetchPage();
    assert.equal(policies.data.length, 6);
    const permitted = policies.data
      .filter((p) => p.permittedByDesign === true)
      .map((p) => p.revenueModelCode)
      .sort();
    const refused = policies.data
      .filter((p) => p.permittedByDesign === false)
      .map((p) => p.revenueModelCode)
      .sort();
    assert.deepEqual(permitted, [
      "revenue/consumer-document-fee",
      "revenue/consumer-subscription",
      "revenue/directory-listing-flat",
      "revenue/law-firm-saas-license",
    ]);
    assert.deepEqual(refused, [
      "revenue/per-referral-fee",
      "revenue/success-fee-share",
    ]);
  });

  test("typed @osdk/client executes VALIDATE_ONLY -> VALIDATE_AND_EXECUTE and reads back governed objects", async () => {
    const runtime = await createLegalSupportRuntime();

    const caseParams: createLegalSupportCase.Params = {
      caseId: "case:jpn:2026-001",
      jurisdiction: "JPN",
      documentType: "service-agreement-draft",
      serviceMode: "mode/lawyer-reviewed",
      revenuePolicyId: "policy:revenue/law-firm-saas-license",
      revenueModelCode: "revenue/law-firm-saas-license",
      disputeArisen: false,
      egressPermitted: false,
      credentialCardRef: "credcard:awai-vm/legal-support-jpn-01",
      status: "proposed",
    };

    // 1. VALIDATE_ONLY succeeds without mutating store.
    const caseValidation = await runtime.client(createLegalSupportCase).applyAction(caseParams, {
      $validateOnly: true,
    });
    assert.equal(caseValidation.result, "VALID");
    assert.equal(runtime.store.objects.LegalSupportCase.size, 0);

    // 2. VALIDATE_AND_EXECUTE persists case and returns edit receipt.
    const caseExecution = await runtime.client(createLegalSupportCase).applyAction(caseParams, {
      $returnEdits: true,
    });
    assert.equal(caseExecution.type, "edits");
    assert.equal(caseExecution.addedObjects.length, 1);
    assert.equal(caseExecution.addedObjects[0].objectType, "LegalSupportCase");
    assert.equal(caseExecution.addedObjects[0].primaryKey, caseParams.caseId);

    // Confirm exact wire mode sequence for create-legal-support-case.
    const caseApplyReqs = runtime.requests.filter((r) =>
      r.pathname.endsWith("/actions/create-legal-support-case/apply"),
    );
    assert.deepEqual(
      caseApplyReqs.map((r) => (r.body?.options as { mode?: string } | undefined)?.mode),
      ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"],
    );

    // 3. Create DocumentAssemblyDraft with effectMode="propose".
    const draftValidation = await runtime.client(createDocumentAssemblyDraft).applyAction(
      {
        draftId: "draft:jpn:2026-001",
        caseId: caseParams.caseId,
        templateCode: "jpn-saas-msa-v1",
        assembledBy: "LegalSupportAdvisor",
        effectMode: "propose",
        readyForLawyerReview: true,
      },
      { $validateOnly: true },
    );
    assert.equal(draftValidation.result, "VALID");

    const draftExec = await runtime.client(createDocumentAssemblyDraft).applyAction(
      {
        draftId: "draft:jpn:2026-001",
        caseId: caseParams.caseId,
        templateCode: "jpn-saas-msa-v1",
        assembledBy: "LegalSupportAdvisor",
        effectMode: "propose",
        readyForLawyerReview: true,
      },
      { $returnEdits: true },
    );
    assert.equal(draftExec.type, "edits");

    // 4. Create LicensedLawyerHandoff (ADR O1/D9: user-selected lawyer, explicit consent, referralFeeTaken=false).
    const handoffExec = await runtime.client(createLicensedLawyerHandoff).applyAction(
      {
        handoffId: "handoff:jpn:2026-001",
        caseId: caseParams.caseId,
        userSelectedLawyerId: "bengoshi:tokyo-54321",
        lawyerJurisdiction: "JPN",
        licenseVerified: true,
        userConsentRecorded: true,
        amendmentStatus: "personally-reviewed-and-amended",
        referralFeeTaken: false,
      },
      { $returnEdits: true },
    );
    assert.equal(handoffExec.type, "edits");

    // 5. Record GovernorDecisionReceipt.
    const receiptExec = await runtime.client(recordGovernorDecisionReceipt).applyAction(
      {
        receiptId: "receipt:jpn:2026-001",
        caseId: caseParams.caseId,
        actorKind: "LegalSupportGovernor",
        decision: "commit-proposed-draft",
        egressPermitted: false,
        citations: "jpn.moj-ai-contract-guideline-2023 jpn.bengoshi-ho-72",
        recordedAt: "2026-12-12T08:30:00Z",
      },
      { $returnEdits: true },
    );
    assert.equal(receiptExec.type, "edits");

    // 6. Read back all created objects via typed @osdk/client fetchPage().
    const cases = await runtime.client(LegalSupportCase).fetchPage();
    assert.equal(cases.data.length, 1);
    assert.equal(cases.data[0].$primaryKey, "case:jpn:2026-001");
    assert.equal(cases.data[0].jurisdiction, "JPN");
    assert.equal(cases.data[0].egressPermitted, false);
    assert.equal(cases.data[0].credentialCardRef, "credcard:awai-vm/legal-support-jpn-01");

    const drafts = await runtime.client(DocumentAssemblyDraft).fetchPage();
    assert.equal(drafts.data.length, 1);
    assert.equal(drafts.data[0].readyForLawyerReview, true);

    const handoffs = await runtime.client(LicensedLawyerHandoff).fetchPage();
    assert.equal(handoffs.data.length, 1);
    assert.equal(handoffs.data[0].referralFeeTaken, false);
    assert.equal(handoffs.data[0].userConsentRecorded, true);

    const receipts = await runtime.client(GovernorDecisionReceipt).fetchPage();
    assert.equal(receipts.data.length, 1);
    assert.equal(receipts.data[0].actorKind, "LegalSupportGovernor");
    assert.equal(receipts.data[0].egressPermitted, false);
  });

  test("negative control 1: uncatalogued jurisdictions (XXX / ZZZ) are refused fail-closed", async () => {
    const runtime = await createLegalSupportRuntime();

    for (const code of ["XXX", "ZZZ"]) {
      const res = await runtime.client(createLegalSupportCase).applyAction(
        {
          caseId: `case:uncatalogued:${code}`,
          jurisdiction: code,
          documentType: "nda",
          serviceMode: "mode/template-selection",
          revenueModelCode: "revenue/law-firm-saas-license",
          egressPermitted: false,
          credentialCardRef: "credcard:awai-vm/legal-intake",
          status: "proposed",
        },
        { $validateOnly: true },
      );
      assert.equal(res.result, "INVALID", `Uncatalogued jurisdiction ${code} must be refused`);
      assert.ok(
        res.submissionCriteria.some((c) =>
          c.configuredFailureMessage?.includes("jurisdiction-uncatalogued-fail-closed"),
        ),
      );
    }
    assert.equal(runtime.store.objects.LegalSupportCase.size, 0);
  });

  test("negative control 2: :revenue/per-referral-fee and :revenue/success-fee-share are refused by design", async () => {
    const runtime = await createLegalSupportRuntime();

    for (const rev of [":revenue/per-referral-fee", ":revenue/success-fee-share"]) {
      const res = await runtime.client(createLegalSupportCase).applyAction(
        {
          caseId: `case:bad-rev:${rev}`,
          jurisdiction: "GBR",
          documentType: "nda",
          serviceMode: "mode/document-assembly",
          revenueModelCode: rev,
          egressPermitted: false,
          credentialCardRef: "credcard:awai-vm/legal-intake",
          status: "proposed",
        },
        { $validateOnly: true },
      );
      assert.equal(res.result, "INVALID", `Refused revenue model ${rev} must fail closed`);
      assert.ok(
        res.submissionCriteria.some((c) =>
          c.configuredFailureMessage?.includes("revenue-model-refused-by-design"),
        ),
      );
    }

    // Attempting to override policy to permit per-referral-fee is also refused.
    const overrideRes = await runtime.client(createRevenueGatePolicy).applyAction(
      {
        policyId: "policy:override-referral",
        revenueModelCode: ":revenue/per-referral-fee",
        permittedByDesign: true,
        rationale: "attempt to enable referral fee",
      },
      { $validateOnly: true },
    );
    assert.equal(overrideRes.result, "INVALID");
    assert.equal(runtime.store.objects.LegalSupportCase.size, 0);
  });

  test("negative control 3: licensed lawyer handoff without user selection, consent, zero referral fee, or same-jurisdiction licence is refused", async () => {
    const runtime = await createLegalSupportRuntime();

    await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:handoff-guard:001",
        jurisdiction: "JPN",
        documentType: "consultation-brief",
        serviceMode: "mode/lawyer-reviewed",
        revenueModelCode: "revenue/law-firm-saas-license",
        egressPermitted: false,
        credentialCardRef: "credcard:awai-vm/legal-intake",
        status: "proposed",
      },
      { $returnEdits: true },
    );

    // Missing userSelectedLawyerId
    const noSelection = await runtime.client(createLicensedLawyerHandoff).applyAction(
      {
        handoffId: "handoff:bad:1",
        caseId: "case:handoff-guard:001",
        userSelectedLawyerId: "",
        lawyerJurisdiction: "JPN",
        licenseVerified: true,
        userConsentRecorded: true,
        referralFeeTaken: false,
      },
      { $validateOnly: true },
    );
    assert.equal(noSelection.result, "INVALID");

    // Missing explicit user consent
    const noConsent = await runtime.client(createLicensedLawyerHandoff).applyAction(
      {
        handoffId: "handoff:bad:2",
        caseId: "case:handoff-guard:001",
        userSelectedLawyerId: "bengoshi:tokyo-11111",
        lawyerJurisdiction: "JPN",
        licenseVerified: true,
        userConsentRecorded: false,
        referralFeeTaken: false,
      },
      { $validateOnly: true },
    );
    assert.equal(noConsent.result, "INVALID");

    // Attempting referralFeeTaken=true
    const withFee = await runtime.client(createLicensedLawyerHandoff).applyAction(
      {
        handoffId: "handoff:bad:3",
        caseId: "case:handoff-guard:001",
        userSelectedLawyerId: "bengoshi:tokyo-11111",
        lawyerJurisdiction: "JPN",
        licenseVerified: true,
        userConsentRecorded: true,
        referralFeeTaken: true,
      },
      { $validateOnly: true },
    );
    assert.equal(withFee.result, "INVALID");

    // Cross-jurisdiction lawyer (GBR lawyer on JPN case)
    const wrongJurisdiction = await runtime.client(createLicensedLawyerHandoff).applyAction(
      {
        handoffId: "handoff:bad:4",
        caseId: "case:handoff-guard:001",
        userSelectedLawyerId: "solicitor:sra-99999",
        lawyerJurisdiction: "GBR",
        licenseVerified: true,
        userConsentRecorded: true,
        referralFeeTaken: false,
      },
      { $validateOnly: true },
    );
    assert.equal(wrongJurisdiction.result, "INVALID");
    assert.equal(runtime.store.objects.LicensedLawyerHandoff.size, 0);
  });

  test("negative control 4: raw secret material and unreviewed egress are refused (ADR-2608130100 / ADR-0093)", async () => {
    const runtime = await createLegalSupportRuntime();

    for (const rawSecret of [
      `${"sk"}-live-synthetic-fixture-0001`,
      `${"ghp"}_syntheticFixtureToken0001`,
      `Bearer synthetic.jwt.fixture`,
      "token=raw-secret-value",
    ]) {
      const secretRes = await runtime.client(createLegalSupportCase).applyAction(
        {
          caseId: "case:bad-secret",
          jurisdiction: "JPN",
          documentType: "nda",
          serviceMode: "mode/template-selection",
          revenueModelCode: "revenue/law-firm-saas-license",
          egressPermitted: false,
          credentialCardRef: rawSecret,
          status: "proposed",
        },
        { $validateOnly: true },
      );
      assert.equal(secretRes.result, "INVALID", `Raw secret ${rawSecret} must be refused`);
      assert.ok(
        secretRes.submissionCriteria.some((c) =>
          c.configuredFailureMessage?.includes("credential-card-raw-secret-refused"),
        ),
      );
    }

    // Unreviewed egress (egressPermitted=true) must be refused.
    const egressRes = await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:bad-egress",
        jurisdiction: "JPN",
        documentType: "nda",
        serviceMode: "mode/template-selection",
        revenueModelCode: "revenue/law-firm-saas-license",
        egressPermitted: true,
        credentialCardRef: "credcard:awai-vm/legal-intake",
        status: "proposed",
      },
      { $validateOnly: true },
    );
    assert.equal(egressRes.result, "INVALID");
    assert.ok(
      egressRes.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("green-cross-egress-refused"),
      ),
    );
    assert.equal(runtime.store.objects.LegalSupportCase.size, 0);
  });
});
