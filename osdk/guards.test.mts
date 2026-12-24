import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  validateChokaiShikko,
  validateGaibuKensho,
  validateLawyerHandoffD9,
  validateRinriShohekiParams,
  validateShomeiBinding,
} from "./guards.mts";
import { createDomainOsdkRuntime } from "./runtime.mts";

const T0 = "2026-12-15T00:00:00.000Z";

function codes(result: { ok: boolean; failures?: readonly { code: string }[] }): string[] {
  return (result.failures ?? []).map((f) => f.code);
}

const validHandoff = (): Record<string, unknown> => ({
  entityId: "handoff-syn-001",
  caseId: "case-syn-001",
  lawyerLicenseId: "lic-syn-001",
  licenseVerified: true,
  handoffTimestamp: T0,
  honninSentakuShoko: "honnin-chokusetsu-nyuryoku:syn-001",
  kohoSuisenNashi: true,
  mukakoSoshin: true,
  userConsentRecorded: true,
  referralFeeCharged: false,
  targetJurisdiction: "JPN",
  o9JimushoNaiGentei: true,
  chokaiJotai: "seijo",
  gaibuKenshoJotai: "verified",
  evaluatedAt: T0,
  egressPermitted: false,
  governanceStatus: "admitted",
  createdAt: T0,
});

const validShomei = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  entityId: "shomei-syn-001",
  caseId: "case-syn-001",
  jurisdiction: "JPN",
  shomeiKind: "service",
  mode: "mode/legal-analysis",
  attestedAt: "2026-12-01T00:00:00.000Z",
  expiresAt: "2026-12-31T00:00:00.000Z",
  egressPermitted: false,
  governanceStatus: "admitted",
  createdAt: T0,
  ...overrides,
});

const validCase = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  entityId: "case-syn-001",
  caseTitle: "synthetic",
  caseStatus: "intake",
  documentType: "doc/synthetic",
  jurisdiction: "JPN",
  serviceMode: "mode/lawyer-reviewed",
  revenueModelCode: "revenue/law-firm-saas-license",
  disputeArisen: false,
  yakuwari: "bengo-soudan",
  shomeiId: "",
  evaluatedAt: T0,
  chokaiJotai: "seijo",
  gaibuKenshoJotai: "verified",
  egressPermitted: false,
  governanceStatus: "admitted",
  createdAt: T0,
  ...overrides,
});

function createSyntheticCase(runtime: ReturnType<typeof createDomainOsdkRuntime>, overrides: Record<string, unknown> = {}): void {
  const result = runtime.executeAction("create-legal-support-case", "VALIDATE_AND_EXECUTE", validCase(overrides));
  assert.equal(result.ok, true, result.reason);
}

describe("AWAI-4174 domain guards", () => {
  it("B10-6910-001 (D9) admits a fully evidenced user-selected handoff", () => {
    const runtime = createDomainOsdkRuntime();
    createSyntheticCase(runtime);
    const result = runtime.executeAction("create-licensed-lawyer-handoff", "VALIDATE_AND_EXECUTE", validHandoff());
    assert.equal(result.ok, true, result.reason);
    assert.equal(runtime.listObjects("LicensedLawyerHandoff").length, 1);
  });

  it("B10-6910-001 (D9) refuses each missing guard fail-closed", () => {
    const cases: Array<[Record<string, unknown>, string]> = [
      [{ honninSentakuShoko: "" }, "d9-honnin-sentaku-fubi"],
      [{ kohoSuisenNashi: false }, "d9-koho-suisen-kyohi"],
      [{ mukakoSoshin: false }, "d9-mukako-soshin-ihan"],
      [{ userConsentRecorded: false }, "adr-o1-d9-user-consent-required"],
      [{ referralFeeCharged: true }, "referral-fee-strictly-prohibited"],
      [{ o9JimushoNaiGentei: false }, "d9-jpn-o9-jimusho-gai-ihan"],
      [{ chokaiJotai: "gyomu-teishi" }, "chokai-kokuchi-shikko-hold"],
      [{ gaibuKenshoJotai: "timeout" }, "gaibu-kensho-shippai-hold"],
    ];
    for (const [override, code] of cases) {
      const runtime = createDomainOsdkRuntime();
      createSyntheticCase(runtime);
      const result = runtime.executeAction("create-licensed-lawyer-handoff", "VALIDATE_ONLY", {
        ...validHandoff(),
        ...override,
      });
      assert.equal(result.ok, false, code);
      assert.ok(codes(result).includes(code), `${code} not in ${codes(result).join(",")}`);
    }
  });

  it("S42.9.27 (N03) holds on a notice at or before evaluation time and on unparseable timestamps", () => {
    assert.deepEqual(validateChokaiShikko("seijo", "", T0), []);
    assert.equal(validateChokaiShikko("seijo", "2026-12-14T00:00:00Z", T0).length, 1);
    assert.equal(validateChokaiShikko("seijo", T0, T0).length, 1);
    assert.deepEqual(validateChokaiShikko("seijo", "2026-12-16T00:00:00Z", T0), []);
    assert.equal(validateChokaiShikko("seijo", "not-a-date", T0).length, 1);
    assert.equal(validateChokaiShikko("revoked", "", T0).length, 1);
  });

  it("004 external verification fails closed unless verified", () => {
    assert.deepEqual(validateGaibuKensho("verified"), []);
    assert.deepEqual(validateGaibuKensho(""), []);
    assert.equal(validateGaibuKensho("unreachable")[0]?.code, "gaibu-kensho-shippai-hold");
  });

  it("B10-6910-N01 binds AnkenShomei to one matter and its expiry", () => {
    const runtime = createDomainOsdkRuntime();
    assert.equal(runtime.executeAction("create-anken-shomei", "VALIDATE_AND_EXECUTE", validShomei()).ok, true);

    const bareTuple = runtime.executeAction("create-anken-shomei", "VALIDATE_ONLY", validShomei({ entityId: "[service mode/x]" }));
    assert.ok(codes(bareTuple).includes("shomei-hadaka-tuple-kyohi"));
    const badWindow = runtime.executeAction(
      "create-anken-shomei",
      "VALIDATE_ONLY",
      validShomei({ entityId: "shomei-syn-002", expiresAt: "2026-11-01T00:00:00Z" }),
    );
    assert.ok(codes(badWindow).includes("shomei-keishiki-fubi"));

    const ok = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", validCase({
      serviceMode: "mode/legal-analysis",
      shomeiId: "shomei-syn-001",
    }));
    assert.equal(ok.ok, true, ok.reason);

    const replay = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", validCase({
      entityId: "case-syn-002",
      serviceMode: "mode/legal-analysis",
      shomeiId: "shomei-syn-001",
    }));
    assert.ok(codes(replay).includes("shomei-anken-oudan-replay"));

    const expired = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", validCase({
      serviceMode: "mode/legal-analysis",
      shomeiId: "shomei-syn-001",
      evaluatedAt: "2027-01-15T00:00:00Z",
    }));
    assert.ok(codes(expired).includes("shomei-kigen-gire"));

    const beforeAttested = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", validCase({
      serviceMode: "mode/legal-analysis",
      shomeiId: "shomei-syn-001",
      evaluatedAt: "2026-11-30T23:59:59Z",
    }));
    assert.equal(beforeAttested.ok, false);
    assert.ok(codes(beforeAttested).includes("shomei-mirai-hizuke"));
    const registered = validShomei();
    assert.deepEqual(validateShomeiBinding("case-syn-001", "shomei-syn-001", T0, registered), []);
    assert.equal(
      validateShomeiBinding("case-syn-001", "shomei-syn-001", "2026-11-30T23:59:59Z", registered)[0]?.code,
      "shomei-mirai-hizuke",
    );

    const unknownRole = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", validCase({
      serviceMode: "mode/legal-analysis",
      shomeiId: "shomei-syn-001",
      yakuwari: "paralegal",
    }));
    assert.ok(codes(unknownRole).includes("rinri-shoheki-michi-yakuwari"));
  });

  it("rejects uncatalogued jurisdictions, refused revenue, and uncovered modes fail-closed", () => {
    const runtime = createDomainOsdkRuntime();
    const unknown = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", validCase({ jurisdiction: "XXX" }));
    assert.ok(codes(unknown).includes("jurisdiction-uncatalogued-fail-closed"));

    const refused = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", validCase({ revenueModelCode: "revenue/per-referral-fee" }));
    assert.ok(codes(refused).includes("revenue-model-refused-by-design"));

    const prohibited = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", validCase({ serviceMode: "mode/referral-placement" }));
    assert.ok(codes(prohibited).includes("service-mode-not-admissible"));
  });

  it("re-evaluates mid-matter revenue, dispute, discipline, verification, and freshness state", () => {
    const runtime = createDomainOsdkRuntime();
    createSyntheticCase(runtime, {
      serviceMode: "mode/document-assembly",
      knownGapsSlaMaxNichi: 180,
    });

    const revenueFlip = runtime.executeAction("modify-legal-support-case", "VALIDATE_ONLY", {
      objectToModifyParameter: "case-syn-001",
      revenueModelCode: "revenue/consumer-subscription",
    });
    assert.ok(codes(revenueFlip).includes("revenue-mode-not-admissible"));

    const disputeFlip = runtime.executeAction("modify-legal-support-case", "VALIDATE_ONLY", {
      objectToModifyParameter: "case-syn-001",
      disputeArisen: true,
    });
    assert.ok(codes(disputeFlip).includes("no-licensed-reviewer"));

    const disciplineFlip = runtime.executeAction("modify-legal-support-case", "VALIDATE_ONLY", {
      objectToModifyParameter: "case-syn-001",
      chokaiJotai: "taikai-meirei",
      chokaiKokuchiAt: T0,
    });
    assert.ok(codes(disciplineFlip).includes("chokai-kokuchi-shikko-hold"));

    const externalFlip = runtime.executeAction("modify-legal-support-case", "VALIDATE_ONLY", {
      objectToModifyParameter: "case-syn-001",
      gaibuKenshoJotai: "timeout",
    });
    assert.ok(codes(externalFlip).includes("gaibu-kensho-shippai-hold"));

    const stale = runtime.executeAction("modify-legal-support-case", "VALIDATE_ONLY", {
      objectToModifyParameter: "case-syn-001",
      evaluatedAt: "2027-03-02T00:00:00Z",
      knownGapsSlaMaxNichi: 400,
    });
    assert.ok(codes(stale).includes("known-gaps-sendo-sla-choka"));
  });

  it("enforces the 6-role romaji ethical walls", () => {
    assert.deepEqual(validateRinriShohekiParams({ yakuwari: "bengo-bengoshi" }), []);
    assert.equal(validateRinriShohekiParams({ yakuwari: "lawyer" })[0]?.code, "rinri-shoheki-michi-yakuwari");
    assert.ok(
      validateRinriShohekiParams({ yakuwari: "saiban", kenmuYakuwari: "kensatsu" }).some((f) => f.code === "rinri-shoheki-kenmu-kinshi"),
    );
    assert.ok(
      validateRinriShohekiParams({ yakuwari: "bengo-soudan", dokusenKoi: "koi/dairi-koso" }).some((f) => f.code === "dokusen-gyomu-kyokai-ihan"),
    );
    assert.ok(
      validateRinriShohekiParams({ yakuwari: "gyosei-tetsuzuki", disputeArisen: true }).some((f) => f.code === "dokusen-gyomu-kyokai-ihan"),
    );
    assert.ok(
      validateRinriShohekiParams({ yakuwari: "bengo-bengoshi", aitegataKanyo: true }).some((f) => f.code === "rinri-shoheki-rieki-sohan"),
    );
    assert.ok(
      validateRinriShohekiParams({ yakuwari: "kensatsu", taishoYakuwari: "bengo-bengoshi" }).some(
        (f) => f.code === "rinri-shoheki-data-kyokai-ihan",
      ),
    );
    assert.ok(
      validateRinriShohekiParams({ yakuwari: "bengo-soudan", taishoYakuwari: "bengo-bengoshi" }).some(
        (f) => f.parameter === "eachOperationDoi",
      ),
    );
    assert.deepEqual(
      validateRinriShohekiParams({ yakuwari: "bengo-soudan", taishoYakuwari: "bengo-bengoshi", eachOperationDoi: true }),
      [],
    );
    assert.ok(
      validateRinriShohekiParams({
        yakuwari: "bengo-bengoshi",
        taishoYakuwari: "horitsu-jimusho",
        jimushoId: "firm-a",
        taishoJimushoId: "firm-b",
      }).some((f) => f.parameter === "taishoJimushoId"),
    );

    const runtime = createDomainOsdkRuntime();
    createSyntheticCase(runtime, { serviceMode: "mode/document-assembly", shomeiId: "" });
    const refused = runtime.executeAction("create-rinri-shoheki-kensa", "VALIDATE_ONLY", {
      entityId: "kensa-syn-001",
      caseId: "case-syn-001",
      yakuwari: "saiban",
      serviceMode: "mode/legal-analysis",
      recordedAt: T0,
      egressPermitted: false,
    });
    assert.equal(refused.ok, false);
    assert.ok(codes(refused).includes("dokusen-gyomu-kyokai-ihan"));
  });

  it("rejects a non-conditional AnkenShomei and a handoff without a registered case", () => {
    const runtime = createDomainOsdkRuntime();
    const notConditional = runtime.executeAction("create-anken-shomei", "VALIDATE_ONLY", validShomei({
      entityId: "shomei-syn-003",
      mode: "mode/document-assembly",
    }));
    assert.ok(codes(notConditional).includes("shomei-conditional-only"));

    const missingCase = runtime.executeAction("create-licensed-lawyer-handoff", "VALIDATE_ONLY", validHandoff());
    assert.ok(codes(missingCase).includes("case-not-found"));
  });

  it("D9 pure validator reports every failure at once", () => {
    const failures = validateLawyerHandoffD9({});
    assert.ok(failures.length >= 6);
  });
});
