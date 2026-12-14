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
  AnkenShomei,
  createAnkenShomei,
  createDocumentAssemblyDraft,
  createLegalSupportCase,
  createLicensedLawyerHandoff,
  createRevenueGatePolicy,
  createRinriShohekiKensa,
  DocumentAssemblyDraft,
  GovernorDecisionReceipt,
  JurisdictionRule,
  JurisdictionVerdict,
  LegalJurisdiction,
  LegalSupportCase,
  LicensedLawyerHandoff,
  modifyLegalSupportCase,
  recordGovernorDecisionReceipt,
  RevenueGatePolicy,
  RinriShohekiKensa,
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

    // 4. Create LicensedLawyerHandoff (ADR O1/D9: user-selected lawyer, explicit consent, zero referral fee, D9 guards).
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

  test("negative control 5 (B10-6910-N01): AnkenShomei enforces matter-id & expiry binding and rejects bare tuples, cross-matter replay, and expiry", async () => {
    const runtime = await createLegalSupportRuntime();

    // Register valid matter-bound AnkenShomei for case:A
    const shomeiExec = await runtime.client(createAnkenShomei).applyAction(
      {
        shomeiId: "shomei:jpn:case-a",
        caseId: "case:n01:A",
        jurisdiction: "JPN",
        shomeiKind: "service",
        mode: "mode/legal-analysis",
        attestedAt: "2026-12-01T00:00:00Z",
        expiresAt: "2026-12-31T23:59:59Z",
        status: "active",
      },
      { $returnEdits: true },
    );
    assert.equal(shomeiExec.type, "edits");

    // Attempting to attest a prohibited mode in JPN must fail closed
    const prohibitedShomei = await runtime.client(createAnkenShomei).applyAction(
      {
        shomeiId: "shomei:jpn:prohibited",
        caseId: "case:n01:A",
        jurisdiction: "JPN",
        shomeiKind: "service",
        mode: "mode/referral-placement",
        attestedAt: "2026-12-01T00:00:00Z",
        expiresAt: "2026-12-31T23:59:59Z",
        status: "active",
      },
      { $validateOnly: true },
    );
    assert.equal(prohibitedShomei.result, "INVALID");

    // Case A with matching shomeiId and valid evaluatedAt <= expiresAt succeeds
    const validCase = await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:n01:A",
        jurisdiction: "JPN",
        documentType: "contract-analysis",
        serviceMode: "mode/legal-analysis",
        revenueModelCode: "revenue/law-firm-saas-license",
        disputeArisen: false,
        egressPermitted: false,
        credentialCardRef: "credcard:awai-vm/legal-n01-a",
        status: "proposed",
        shomeiId: "shomei:jpn:case-a",
        evaluatedAt: "2026-12-15T00:00:00Z",
      },
      { $returnEdits: true },
    );
    assert.equal(validCase.type, "edits");

    // Bare tuple shomeiId rejected fail-closed
    const bareTuple = await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:n01:bare",
        jurisdiction: "JPN",
        documentType: "contract-analysis",
        serviceMode: "mode/legal-analysis",
        revenueModelCode: "revenue/law-firm-saas-license",
        disputeArisen: false,
        egressPermitted: false,
        credentialCardRef: "credcard:awai-vm/legal-n01-bare",
        status: "proposed",
        shomeiId: "[:service :mode/legal-analysis]",
        evaluatedAt: "2026-12-15T00:00:00Z",
      },
      { $validateOnly: true },
    );
    assert.equal(bareTuple.result, "INVALID");
    assert.ok(
      bareTuple.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("shomei-hadaka-tuple-kyohi"),
      ),
    );

    // Cross-matter replay: case B reusing case A's AnkenShomei rejected fail-closed
    const replay = await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:n01:B",
        jurisdiction: "JPN",
        documentType: "contract-analysis",
        serviceMode: "mode/legal-analysis",
        revenueModelCode: "revenue/law-firm-saas-license",
        disputeArisen: false,
        egressPermitted: false,
        credentialCardRef: "credcard:awai-vm/legal-n01-b",
        status: "proposed",
        shomeiId: "shomei:jpn:case-a",
        evaluatedAt: "2026-12-15T00:00:00Z",
      },
      { $validateOnly: true },
    );
    assert.equal(replay.result, "INVALID");
    assert.ok(
      replay.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("shomei-anken-oudan-replay"),
      ),
    );

    // Expired attestation: evaluatedAt > expiresAt rejected fail-closed
    const expired = await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:n01:A",
        jurisdiction: "JPN",
        documentType: "contract-analysis",
        serviceMode: "mode/legal-analysis",
        revenueModelCode: "revenue/law-firm-saas-license",
        disputeArisen: false,
        egressPermitted: false,
        credentialCardRef: "credcard:awai-vm/legal-n01-exp",
        status: "proposed",
        shomeiId: "shomei:jpn:case-a",
        evaluatedAt: "2027-01-01T00:00:00Z",
      },
      { $validateOnly: true },
    );
    assert.equal(expired.result, "INVALID");
    assert.ok(
      expired.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("shomei-kigen-gire"),
      ),
    );

    const shomeiPage = await runtime.client(AnkenShomei).fetchPage();
    assert.equal(shomeiPage.data.length, 1);
  });

  test("negative control 6 (B10-6910-001, N03, 004): D9 fail-closed guards, S42.9.27 revocation hold, and external verification failure on handoff", async () => {
    const runtime = await createLegalSupportRuntime();

    await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:d9:001",
        jurisdiction: "JPN",
        documentType: "consultation-brief",
        serviceMode: "mode/lawyer-reviewed",
        revenueModelCode: "revenue/law-firm-saas-license",
        disputeArisen: false,
        egressPermitted: false,
        credentialCardRef: "credcard:awai-vm/legal-d9-001",
        status: "proposed",
      },
      { $returnEdits: true },
    );

    const validHandoff = {
      handoffId: "handoff:d9:ok",
      caseId: "case:d9:001",
      userSelectedLawyerId: "bengoshi:syn-90001",
      lawyerJurisdiction: "JPN",
      licenseVerified: true,
      userConsentRecorded: true,
      amendmentStatus: "personally-reviewed-and-amended",
      referralFeeTaken: false,
      honninSentakuShoko: "honnin-chokusetsu-nyuryoku:syn-d9",
      kohoSuisenNashi: true,
      mukakoSoshin: true,
      o9JimushoNaiGentei: true,
      chokaiJotai: "seijo",
      gaibuKenshoJotai: "verified",
      evaluatedAt: "2026-12-15T00:00:00Z",
    };

    const cases: Array<[string, Record<string, unknown>, string]> = [
      ["missing honninSentakuShoko", { honninSentakuShoko: "" }, "d9-honnin-sentaku-fubi"],
      ["kohoSuisenNashi=false", { kohoSuisenNashi: false }, "d9-koho-suisen-kyohi"],
      ["mukakoSoshin=false", { mukakoSoshin: false }, "d9-mukako-soshin-ihan"],
      ["JPN O9 outside-firm list", { o9JimushoNaiGentei: false }, "d9-jpn-o9-jimusho-gai-ihan"],
      ["N03 S42.9.27 gyomu-teishi", { chokaiJotai: "gyomu-teishi", chokaiKokuchiAt: "2026-12-15T00:00:00Z" }, "chokai-kokuchi-shikko-hold"],
      ["004 external verification timeout", { gaibuKenshoJotai: "timeout" }, "gaibu-kensho-shippai-hold"],
    ];

    for (const [label, patch, expectedCode] of cases) {
      const res = await runtime.client(createLicensedLawyerHandoff).applyAction(
        { ...validHandoff, ...patch },
        { $validateOnly: true },
      );
      assert.equal(res.result, "INVALID", `${label} must fail closed`);
      assert.ok(
        res.submissionCriteria.some((c) => c.configuredFailureMessage?.includes(expectedCode)),
        `${label} must report ${expectedCode}`,
      );
    }
  });

  test("negative control 7 (N02, N03, N04, 004, 005): mid-matter flips and freshness SLA fail closed on modifyLegalSupportCase", async () => {
    const runtime = await createLegalSupportRuntime();

    await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:flip:001",
        jurisdiction: "JPN",
        documentType: "standard-form",
        serviceMode: "mode/document-assembly",
        revenueModelCode: "revenue/law-firm-saas-license",
        disputeArisen: false,
        egressPermitted: false,
        credentialCardRef: "credcard:awai-vm/legal-flip-001",
        status: "proposed",
        yakuwari: "gyosei-tetsuzuki",
        evaluatedAt: "2026-12-15T00:00:00Z",
        knownGapsSlaMaxNichi: 180,
      },
      { $returnEdits: true },
    );

    // N02: mid-matter flip to conditional revenue-mode without shomei
    const revFlip = await runtime.client(modifyLegalSupportCase).applyAction(
      { objectToModifyParameter: "case:flip:001", revenueModelCode: "revenue/consumer-subscription" },
      { $validateOnly: true },
    );
    assert.equal(revFlip.result, "INVALID");
    assert.ok(
      revFlip.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("revenue-mode-not-admissible"),
      ),
    );

    // N04: mid-matter flip disputeArisen=true blocks both no-licensed-reviewer and gyosei-tetsuzuki exclusive practice
    const disputeFlip = await runtime.client(modifyLegalSupportCase).applyAction(
      { objectToModifyParameter: "case:flip:001", disputeArisen: true },
      { $validateOnly: true },
    );
    assert.equal(disputeFlip.result, "INVALID");
    assert.ok(
      disputeFlip.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("no-licensed-reviewer"),
      ),
    );
    assert.ok(
      disputeFlip.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("dokusen-gyomu-kyokai-ihan"),
      ),
    );

    // N03: S42.9.27 disciplinary suspension notice triggers immediate HOLD
    const chokaiFlip = await runtime.client(modifyLegalSupportCase).applyAction(
      {
        objectToModifyParameter: "case:flip:001",
        chokaiJotai: "taikai-meirei",
        chokaiKokuchiAt: "2026-12-15T00:00:00Z",
      },
      { $validateOnly: true },
    );
    assert.equal(chokaiFlip.result, "INVALID");
    assert.ok(
      chokaiFlip.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("chokai-kokuchi-shikko-hold"),
      ),
    );

    // 004: external verification failure triggers fail-closed HOLD
    const gaibuFail = await runtime.client(modifyLegalSupportCase).applyAction(
      { objectToModifyParameter: "case:flip:001", gaibuKenshoJotai: "error" },
      { $validateOnly: true },
    );
    assert.equal(gaibuFail.result, "INVALID");
    assert.ok(
      gaibuFail.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("gaibu-kensho-shippai-hold"),
      ),
    );

    // 005: known-gaps freshness SLA exceeded (either tighter SLA or past 2027-03-01 effective date)
    const staleSla = await runtime.client(modifyLegalSupportCase).applyAction(
      {
        objectToModifyParameter: "case:flip:001",
        evaluatedAt: "2027-03-02T00:00:00Z",
        knownGapsSlaMaxNichi: 400,
      },
      { $validateOnly: true },
    );
    assert.equal(staleSla.result, "INVALID");
    assert.ok(
      staleSla.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("known-gaps-sendo-sla-choka"),
      ),
    );
  });

  test("negative control 8: multi-role ethical walls enforce 6 canonical Japanese romaji roles and refuse legacy English names and boundary breaches", async () => {
    const runtime = await createLegalSupportRuntime();

    await runtime.client(createLegalSupportCase).applyAction(
      {
        caseId: "case:wall:001",
        jurisdiction: "JPN",
        documentType: "msa",
        serviceMode: "mode/lawyer-reviewed",
        revenueModelCode: "revenue/law-firm-saas-license",
        disputeArisen: false,
        egressPermitted: false,
        credentialCardRef: "credcard:awai-vm/legal-wall-001",
        status: "proposed",
        yakuwari: "bengo-bengoshi",
      },
      { $returnEdits: true },
    );

    // Positive: same-firm bengo-bengoshi <-> horitsu-jimusho
    const okWall = await runtime.client(createRinriShohekiKensa).applyAction(
      {
        kensaId: "kensa:ok:001",
        caseId: "case:wall:001",
        yakuwari: "bengo-bengoshi",
        taishoYakuwari: "horitsu-jimusho",
        dokusenKoi: "bengoshi-seisa",
        serviceMode: "mode/lawyer-reviewed",
        disputeArisen: false,
        jimushoId: "jimusho:syn-01",
        taishoJimushoId: "jimusho:syn-01",
        aitegataKanyo: false,
        kakuriTaisho: false,
        eachOperationDoi: true,
        recordedAt: "2026-12-15T00:00:00Z",
      },
      { $returnEdits: true },
    );
    assert.equal(okWall.type, "edits");

    const badCases: Array<[string, Record<string, unknown>, string]> = [
      ["legacy bengo-client refused", { yakuwari: "bengo-client" }, "rinri-shoheki-michi-yakuwari"],
      ["legacy bengo-counsel refused", { yakuwari: "bengo-counsel" }, "rinri-shoheki-michi-yakuwari"],
      ["legacy gyosei refused", { yakuwari: "gyosei" }, "rinri-shoheki-michi-yakuwari"],
      ["bengo-soudan doing bengoshi-seisa", { yakuwari: "bengo-soudan", dokusenKoi: "bengoshi-seisa" }, "dokusen-gyomu-kyokai-ihan"],
      ["horitsu-jimusho doing bengoshi-seisa", { yakuwari: "horitsu-jimusho", dokusenKoi: "bengoshi-seisa" }, "dokusen-gyomu-kyokai-ihan"],
      ["saiban doing dairi-koso", { yakuwari: "saiban", dokusenKoi: "dairi-koso" }, "dokusen-gyomu-kyokai-ihan"],
      ["kensatsu doing saiban-handan", { yakuwari: "kensatsu", dokusenKoi: "saiban-handan" }, "dokusen-gyomu-kyokai-ihan"],
      ["gyosei-tetsuzuki handling dispute", { yakuwari: "gyosei-tetsuzuki", disputeArisen: true }, "dokusen-gyomu-kyokai-ihan"],
      ["saiban + bengo-bengoshi concurrent", { yakuwari: "saiban", kenmuYakuwari: "bengo-bengoshi" }, "rinri-shoheki-kenmu-kinshi"],
      ["aitegataKanyo conflict", { yakuwari: "bengo-bengoshi", aitegataKanyo: true }, "rinri-shoheki-rieki-sohan"],
      ["kensatsu reading bengo-soudan data", { yakuwari: "kensatsu", taishoYakuwari: "bengo-soudan" }, "rinri-shoheki-data-kyokai-ihan"],
      ["bengo-soudan -> bengo-bengoshi without consent", { yakuwari: "bengo-soudan", taishoYakuwari: "bengo-bengoshi", eachOperationDoi: false }, "rinri-shoheki-data-kyokai-ihan"],
      ["cross-firm bengo-bengoshi <-> horitsu-jimusho", { yakuwari: "bengo-bengoshi", taishoYakuwari: "horitsu-jimusho", jimushoId: "jimusho:syn-01", taishoJimushoId: "jimusho:syn-02" }, "rinri-shoheki-data-kyokai-ihan"],
    ];

    for (const [label, patch, expectedCode] of badCases) {
      const res = await runtime.client(createRinriShohekiKensa).applyAction(
        {
          kensaId: `kensa:bad:${label}`,
          caseId: "case:wall:001",
          yakuwari: "bengo-bengoshi",
          disputeArisen: false,
          aitegataKanyo: false,
          kakuriTaisho: false,
          eachOperationDoi: false,
          recordedAt: "2026-12-15T00:00:00Z",
          ...patch,
        },
        { $validateOnly: true },
      );
      assert.equal(res.result, "INVALID", `${label} must fail closed`);
      assert.ok(
        res.submissionCriteria.some((c) => c.configuredFailureMessage?.includes(expectedCode)),
        `${label} must report ${expectedCode}`,
      );
    }

    const kensaPage = await runtime.client(RinriShohekiKensa).fetchPage();
    assert.equal(kensaPage.data.length, 1);
    assert.equal(kensaPage.data[0].yakuwari, "bengo-bengoshi");
  });
});
