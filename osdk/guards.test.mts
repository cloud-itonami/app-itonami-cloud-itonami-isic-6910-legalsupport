import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  validateChokaiShikko,
  validateGaibuKensho,
  validateLawyerHandoffD9,
  validateRinriShohekiParams,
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
  mode: "mode/document-assembly",
  attestedAt: "2026-12-01T00:00:00.000Z",
  expiresAt: "2026-12-31T00:00:00.000Z",
  egressPermitted: false,
  governanceStatus: "admitted",
  createdAt: T0,
  ...overrides,
});

describe("AWAI-4174 domain guards", () => {
  it("B10-6910-001 (D9) admits a fully evidenced user-selected handoff", () => {
    const runtime = createDomainOsdkRuntime();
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

    const baseCase = {
      caseTitle: "synthetic",
      caseStatus: "intake",
      documentType: "doc/synthetic",
      yakuwari: "bengo-soudan",
      shomeiId: "shomei-syn-001",
      evaluatedAt: T0,
      chokaiJotai: "seijo",
      gaibuKenshoJotai: "verified",
      egressPermitted: false,
      governanceStatus: "admitted",
      createdAt: T0,
    };
    const ok = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", { ...baseCase, entityId: "case-syn-001" });
    assert.equal(ok.ok, true, ok.reason);

    const replay = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", { ...baseCase, entityId: "case-syn-002" });
    assert.ok(codes(replay).includes("shomei-anken-oudan-replay"));

    const expired = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", {
      ...baseCase,
      entityId: "case-syn-001",
      evaluatedAt: "2027-01-15T00:00:00Z",
    });
    assert.ok(codes(expired).includes("shomei-kigen-gire"));

    const unknownRole = runtime.executeAction("create-legal-support-case", "VALIDATE_ONLY", {
      ...baseCase,
      entityId: "case-syn-001",
      yakuwari: "paralegal",
    });
    assert.ok(codes(unknownRole).includes("rinri-shoheki-michi-yakuwari"));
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

  it("D9 pure validator reports every failure at once", () => {
    const failures = validateLawyerHandoffD9({});
    assert.ok(failures.length >= 6);
  });
});
