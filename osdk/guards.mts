// AWAI-4174 domain guards for the in-process OSDK runtime.
// Pure, fail-closed validators ported from the pre-#12 domain runtime onto the
// generic createDomainOsdkRuntime() action executor:
//   - B10-6910-N01: matter-bound, expiry-bound AnkenShomei (no bare tuples, no cross-matter replay)
//   - B10-6910-001 (D9): user-selected lawyer handoff evidence, no ranking, unmodified transmission,
//     explicit consent, zero referral fee, JPN O9 firm-internal boundary
//   - S42.9.27 (N03): immediate HOLD on disciplinary revocation / suspension notice
//   - 004: external verification fail-closed
//   - 6-role Japanese romaji ethical walls (yakuwari) and exclusive-practice boundaries
//   - 005: known-gaps freshness SLA
//   - jurisdiction / revenue-mode admissibility and N02/N04 live re-evaluation

export interface ValidationFailure {
  readonly code: string;
  readonly parameter?: string;
  readonly message: string;
}

export const CANONICAL_YAKUWARI: ReadonlySet<string> = new Set([
  "bengo-soudan",
  "bengo-bengoshi",
  "horitsu-jimusho",
  "saiban",
  "kensatsu",
  "gyosei-tetsuzuki",
]);

export const CHOKAI_SHIKKO_JOTAI: ReadonlySet<string> = new Set([
  "gyomu-teishi",
  "taikai-meirei",
  "jomei",
  "toroku-massho",
  "shikko",
  "suspended",
  "revoked",
  "disbarred",
]);

export const REFUSED_REVENUE_MODES: ReadonlySet<string> = new Set([
  "revenue/per-referral-fee",
  "revenue/success-fee-share",
]);

export const KNOWN_GAPS_SLA_MAX_NICHI = 180;

export interface JurisdictionCatalog {
  readonly jurisdictions: ReadonlySet<string>;
  readonly verdicts: ReadonlyMap<string, { readonly verdict: string }>;
  readonly rules: ReadonlyMap<string, ReadonlyArray<{ readonly id: string; readonly jurisdiction: string; readonly retrievedAt?: string }>>;
  readonly knownGaps: ReadonlyMap<string, readonly string[]>;
}

export type JurisdictionModeKind = "service" | "revenue";

const ISO8601_RE =
  /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|([+-])(\d{2}):(\d{2})))?$/;
const GAP_DATE_RE = /(\d{4}-\d{2}-\d{2})/;

const YAKUWARI_KINSHI_KOI: Record<string, ReadonlySet<string>> = {
  "bengo-soudan": new Set(["bengoshi-seisa", "jimusho-kanri", "dairi-koso", "saiban-handan", "kensatsu-kiso", "gyosei-shobun"]),
  "bengo-bengoshi": new Set(["saiban-handan", "kensatsu-kiso", "gyosei-shobun"]),
  "horitsu-jimusho": new Set(["bengoshi-seisa", "saiban-handan", "kensatsu-kiso", "gyosei-shobun"]),
  saiban: new Set(["bengoshi-seisa", "dairi-koso", "jimusho-kanri", "kensatsu-kiso", "gyosei-shobun"]),
  kensatsu: new Set(["bengoshi-seisa", "dairi-koso", "jimusho-kanri", "saiban-handan", "gyosei-shobun"]),
  "gyosei-tetsuzuki": new Set(["bengoshi-seisa", "dairi-koso", "jimusho-kanri", "saiban-handan", "kensatsu-kiso"]),
};

const KOKENRYOKU_KINSHI_MODE: ReadonlySet<string> = new Set([
  "mode/legal-analysis",
  "mode/lawyer-reviewed",
  "mode/inhouse-reviewed",
  "mode/referral-placement",
]);
const YAKUWARI_KINSHI_MODE: Record<string, ReadonlySet<string>> = {
  "bengo-soudan": new Set(["mode/referral-placement"]),
  "bengo-bengoshi": new Set(["mode/referral-placement"]),
  "horitsu-jimusho": new Set(["mode/referral-placement"]),
  saiban: KOKENRYOKU_KINSHI_MODE,
  kensatsu: KOKENRYOKU_KINSHI_MODE,
  "gyosei-tetsuzuki": KOKENRYOKU_KINSHI_MODE,
};

const KENMU_KINSHI_PAIRS: ReadonlySet<string> = new Set([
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

const BENGO_RYOIKI: ReadonlySet<string> = new Set(["bengo-soudan", "bengo-bengoshi", "horitsu-jimusho"]);
const KOKENRYOKU_RYOIKI: ReadonlySet<string> = new Set(["saiban", "kensatsu", "gyosei-tetsuzuki"]);

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeModeCode(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.startsWith(":") ? trimmed.slice(1) : trimmed;
}

export function normalizeRevenueModelCode(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.startsWith(":") ? trimmed.slice(1) : trimmed;
}

export function parseIso8601Ms(raw: unknown): number | null {
  if (typeof raw !== "string") return null;
  const match = ISO8601_RE.exec(raw.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const hh = match[4] ? Number(match[4]) : 0;
  const mm = match[5] ? Number(match[5]) : 0;
  const ss = match[6] ? Number(match[6]) : 0;
  const fracRaw = match[7];
  const fms = fracRaw === undefined ? 0 : Number(fracRaw.padEnd(3, "0"));
  const tz = match[8];
  const tzSign = match[9];
  const tzH = match[10] ? Number(match[10]) : 0;
  const tzM = match[11] ? Number(match[11]) : 0;
  const isLeap = y % 400 === 0 || (y % 4 === 0 && y % 100 !== 0);
  const daysInMonth = m === 2 ? (isLeap ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : m >= 1 && m <= 12 ? 31 : 0;
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth || hh > 23 || mm > 59 || ss > 59 || tzH > 23 || tzM > 59) {
    return null;
  }
  const tzOffsetMs = !tz || tz === "Z" ? 0 : (tzSign === "+" ? 1 : -1) * (tzH * 3600 + tzM * 60) * 1000;
  return Date.UTC(y, m - 1, d, hh, mm, ss, fms) - tzOffsetMs;
}

// S42.9.27 (N03): any non-normal disciplinary state, or a notice at/before evaluation time, holds immediately.
export function validateChokaiShikko(chokaiJotai: unknown, chokaiKokuchiAt: unknown, evaluatedAt: unknown): ValidationFailure[] {
  const jotai = asString(chokaiJotai);
  const kokuchi = asString(chokaiKokuchiAt);
  const jotaiShikko = jotai !== "" && jotai !== "seijo" && jotai !== "active";
  let kokuchiShikko = false;
  if (kokuchi !== "") {
    const kokuchiMs = parseIso8601Ms(kokuchi);
    const evalMs = parseIso8601Ms(evaluatedAt);
    kokuchiShikko = kokuchiMs === null || evalMs === null || kokuchiMs <= evalMs;
  }
  if (jotaiShikko || kokuchiShikko || CHOKAI_SHIKKO_JOTAI.has(jotai)) {
    return [
      {
        code: "chokai-kokuchi-shikko-hold",
        parameter: jotaiShikko ? "chokaiJotai" : "chokaiKokuchiAt",
        message: `N03 (Supreme Court S42.9.27): immediate HOLD on disciplinary revocation/suspension notice (chokaiJotai=${JSON.stringify(jotai)}, chokaiKokuchiAt=${JSON.stringify(kokuchi)})`,
      },
    ];
  }
  return [];
}

// 004: external verification must be "verified" when present.
export function validateGaibuKensho(gaibuKenshoJotai: unknown): ValidationFailure[] {
  const jotai = asString(gaibuKenshoJotai);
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
  catalog: JurisdictionCatalog,
  jurisdiction: string,
  evaluatedAt: unknown,
  maxNichi: unknown = KNOWN_GAPS_SLA_MAX_NICHI,
): ValidationFailure[] {
  const max = typeof maxNichi === "number" ? maxNichi : Number(maxNichi);
  if (!catalog.jurisdictions.has(jurisdiction)) {
    return [
      {
        code: "sendo-sla-mi-shusai",
        parameter: "jurisdiction",
        message: `Jurisdiction ${JSON.stringify(jurisdiction)} is uncatalogued for freshness SLA`,
      },
    ];
  }
  const evalMs = parseIso8601Ms(evaluatedAt);
  if (evalMs === null || !Number.isInteger(max) || max <= 0) {
    return [
      {
        code: "sendo-sla-kijunbi-fubi",
        parameter: "evaluatedAt",
        message: `Invalid freshness SLA evaluatedAt=${JSON.stringify(evaluatedAt)} or maxNichi=${String(maxNichi)}`,
      },
    ];
  }
  const rules = catalog.rules.get(jurisdiction) ?? [];
  if (rules.length === 0) {
    return [
      {
        code: "known-gaps-sendo-sla-choka",
        parameter: "evaluatedAt",
        message: `005: no rules found for ${jurisdiction} (fail-closed)`,
      },
    ];
  }
  let oldestMs: number | null = null;
  let oldestStr = "";
  for (const rule of rules) {
    const retrieved = asString(rule.retrievedAt);
    const ms = parseIso8601Ms(retrieved);
    if (ms === null) {
      return [
        {
          code: "known-gaps-sendo-sla-choka",
          parameter: "evaluatedAt",
          message: `005: rule ${rule.id} missing valid retrievedAt`,
        },
      ];
    }
    if (oldestMs === null || ms < oldestMs) {
      oldestMs = ms;
      oldestStr = retrieved;
    }
  }
  const failures: ValidationFailure[] = [];
  if (oldestMs !== null) {
    const ageNichi = Math.trunc(evalMs / 86400000) - Math.trunc(oldestMs / 86400000);
    if (ageNichi > max) {
      failures.push({
        code: "known-gaps-sendo-sla-choka",
        parameter: "evaluatedAt",
        message: `005: oldest rule retrievedAt=${oldestStr} is ${ageNichi} days old (> SLA ${max} days)`,
      });
    }
  }
  for (const gap of catalog.knownGaps.get(jurisdiction) ?? []) {
    const match = GAP_DATE_RE.exec(gap);
    if (!match) continue;
    const gapMs = parseIso8601Ms(match[1]);
    if (gapMs !== null && evalMs >= gapMs) {
      failures.push({
        code: "known-gaps-sendo-sla-choka",
        parameter: "evaluatedAt",
        message: `005: known-gap effective date ${match[1]} reached (re-verification required)`,
      });
    }
  }
  return failures;
}

export function validateRinriShohekiParams(params: Record<string, unknown>): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  const yakuwari = asString(params.yakuwari);
  const taisho = asString(params.taishoYakuwari);
  const kenmuList = asString(params.kenmuYakuwari)
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const koi = asString(params.dokusenKoi).replace(/^:?koi\//, "");
  const serviceMode = normalizeModeCode(asString(params.serviceMode));

  if (!CANONICAL_YAKUWARI.has(yakuwari)) {
    return [
      {
        code: "rinri-shoheki-michi-yakuwari",
        parameter: "yakuwari",
        message: `Role ${JSON.stringify(yakuwari)} is not one of the 6 canonical Japanese romaji roles (${[...CANONICAL_YAKUWARI].join(", ")})`,
      },
    ];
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
    } else if (k !== yakuwari && KENMU_KINSHI_PAIRS.has([yakuwari, k].sort().join("|"))) {
      failures.push({
        code: "rinri-shoheki-kenmu-kinshi",
        parameter: "kenmuYakuwari",
        message: `Incompatible concurrent roles on same matter: ${yakuwari} + ${k}`,
      });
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
      const j1 = asString(params.jimushoId);
      const j2 = asString(params.taishoJimushoId);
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

function catalogKey(jurisdiction: string, modeKind: JurisdictionModeKind, mode: string): string {
  return `${jurisdiction}\u0000${modeKind}\u0000${normalizeModeCode(mode)}`;
}

export function resolveCatalogVerdict(
  catalog: JurisdictionCatalog,
  jurisdiction: string,
  modeKind: JurisdictionModeKind,
  rawMode: string,
): { verdict: string; covered: boolean } {
  if (!catalog.jurisdictions.has(jurisdiction)) return { verdict: "uncovered", covered: false };
  const row = catalog.verdicts.get(catalogKey(jurisdiction, modeKind, rawMode));
  return row ? { verdict: row.verdict, covered: true } : { verdict: "uncovered", covered: false };
}

export function validateModeAdmissibility(
  catalog: JurisdictionCatalog,
  jurisdiction: string,
  modeKind: JurisdictionModeKind,
  rawMode: string,
  shomeiId: string,
  caseId: string,
  evaluatedAt: unknown,
  lookupShomei: (id: string) => Record<string, unknown> | undefined,
): ValidationFailure[] {
  const mode = normalizeModeCode(rawMode);
  if (!mode) return [];
  if (!catalog.jurisdictions.has(jurisdiction)) {
    return [
      {
        code: "jurisdiction-uncatalogued-fail-closed",
        parameter: "jurisdiction",
        message: `Jurisdiction ${JSON.stringify(jurisdiction)} is not in the catalogued jurisdiction fact catalog (fail-closed refusal)`,
      },
    ];
  }
  const row = catalog.verdicts.get(catalogKey(jurisdiction, modeKind, mode));
  const verdict = row?.verdict ?? "uncovered";
  if (verdict === "admissible") return [];
  if (verdict !== "conditional") {
    return [
      {
        code: modeKind === "service" ? "service-mode-not-admissible" : "revenue-mode-not-admissible",
        parameter: modeKind === "service" ? "serviceMode" : "revenueModelCode",
        message: `${modeKind} mode ${JSON.stringify(mode)} in ${jurisdiction} has verdict ${JSON.stringify(verdict)} (fail-closed)`,
      },
    ];
  }
  const id = shomeiId.trim();
  if (/^\[.*\]$/.test(id)) {
    return [
      {
        code: "shomei-hadaka-tuple-kyohi",
        parameter: "shomeiId",
        message: `Bare tuple attestation ${JSON.stringify(id)} is rejected fail-closed; AnkenShomei with caseId and expiresAt is required`,
      },
    ];
  }
  if (!id) {
    return [
      {
        code: modeKind === "service" ? "service-mode-not-admissible" : "revenue-mode-not-admissible",
        parameter: "shomeiId",
        message: `Conditional ${modeKind} mode ${JSON.stringify(mode)} in ${jurisdiction} requires a registered AnkenShomei`,
      },
    ];
  }
  const shomei = lookupShomei(id);
  if (!shomei) {
    return [
      {
        code: modeKind === "service" ? "service-mode-not-admissible" : "revenue-mode-not-admissible",
        parameter: "shomeiId",
        message: `Conditional ${modeKind} mode ${JSON.stringify(mode)} in ${jurisdiction} requires a registered AnkenShomei`,
      },
    ];
  }
  const failures: ValidationFailure[] = [];
  if (asString(shomei.caseId) !== caseId) {
    failures.push({
      code: "shomei-anken-oudan-replay",
      parameter: "shomeiId",
      message: `B10-6910-N01 cross-matter replay refused: AnkenShomei ${id} is bound to ${JSON.stringify(shomei.caseId)}, not ${JSON.stringify(caseId)}`,
    });
  }
  if (
    asString(shomei.shomeiKind) !== modeKind ||
    normalizeModeCode(asString(shomei.mode)) !== mode
  ) {
    failures.push({
      code: "shomei-keishiki-fubi",
      parameter: "shomeiId",
      message: `AnkenShomei ${id} does not match (${modeKind}, ${mode})`,
    });
  }
  const attestedMs = parseIso8601Ms(shomei.attestedAt);
  const expiresMs = parseIso8601Ms(shomei.expiresAt);
  const evalMs = parseIso8601Ms(evaluatedAt);
  if (attestedMs === null || expiresMs === null || attestedMs > expiresMs) {
    failures.push({
      code: "shomei-keishiki-fubi",
      parameter: "shomeiId",
      message: `AnkenShomei ${id} has invalid attestedAt/expiresAt window`,
    });
  } else if (evalMs === null || evalMs > expiresMs) {
    failures.push({
      code: "shomei-kigen-gire",
      parameter: "evaluatedAt",
      message: `AnkenShomei ${id} expired at ${asString(shomei.expiresAt)} for evaluatedAt=${JSON.stringify(evaluatedAt)}`,
    });
  } else if (attestedMs > evalMs) {
    failures.push({
      code: "shomei-mirai-hizuke",
      parameter: "evaluatedAt",
      message: `AnkenShomei ${id} is dated ${asString(shomei.attestedAt)}, after evaluatedAt=${JSON.stringify(evaluatedAt)}`,
    });
  }
  return failures;
}

export function validateCaseAdmissibility(
  catalog: JurisdictionCatalog,
  params: Record<string, unknown>,
  lookupShomei: (id: string) => Record<string, unknown> | undefined,
  requireMode: boolean,
  hasVerifiedHandoff = false,
): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  const jurisdiction = asString(params.jurisdiction);
  const caseId = asString(params.entityId);
  const serviceMode = normalizeModeCode(asString(params.serviceMode));
  const revenueMode = normalizeRevenueModelCode(asString(params.revenueModelCode));
  const shomeiId = asString(params.shomeiId);
  const evaluatedAt = params.evaluatedAt;

  if (serviceMode) {
    failures.push(...validateModeAdmissibility(catalog, jurisdiction, "service", serviceMode, shomeiId, caseId, evaluatedAt, lookupShomei));
  } else if (requireMode) {
    failures.push({
      code: "service-mode-required",
      parameter: "serviceMode",
      message: "serviceMode is required",
    });
  }
  if (revenueMode) {
    if (REFUSED_REVENUE_MODES.has(revenueMode)) {
      failures.push({
        code: "revenue-model-refused-by-design",
        parameter: "revenueModelCode",
        message: `Revenue model ${JSON.stringify(revenueMode)} is refused by design (referral-fee-free invariant)`,
      });
    } else {
      failures.push(...validateModeAdmissibility(catalog, jurisdiction, "revenue", revenueMode, shomeiId, caseId, evaluatedAt, lookupShomei));
    }
  } else if (requireMode) {
    failures.push({
      code: "revenue-model-required",
      parameter: "revenueModelCode",
      message: "revenueModelCode is required",
    });
  }

  failures.push(...validateChokaiShikko(params.chokaiJotai, params.chokaiKokuchiAt, evaluatedAt));
  failures.push(...validateGaibuKensho(params.gaibuKenshoJotai));
  if (params.knownGapsSlaMaxNichi !== undefined && params.knownGapsSlaMaxNichi !== null) {
    failures.push(...validateSendoSla(catalog, jurisdiction, evaluatedAt, params.knownGapsSlaMaxNichi));
  }
  const yakuwari = asString(params.yakuwari);
  if (yakuwari) {
    failures.push(...validateRinriShohekiParams({ yakuwari, serviceMode, disputeArisen: params.disputeArisen === true }));
  }
  if (
    params.disputeArisen === true &&
    serviceMode !== "" &&
    serviceMode !== "mode/lawyer-reviewed" &&
    serviceMode !== "mode/inhouse-reviewed" &&
    !hasVerifiedHandoff
  ) {
    failures.push({
      code: "no-licensed-reviewer",
      parameter: "disputeArisen",
      message: "N04 dispute containment: disputed matter requires a verified licensed reviewer",
    });
  }
  return failures;
}

// B10-6910-001 (D9): user-selected licensed lawyer handoff.
export function validateLawyerHandoffD9(params: Record<string, unknown>): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  if (!asString(params.caseId)) {
    failures.push({ code: "case-id-required", parameter: "caseId", message: "Handoff must be bound to a caseId" });
  }
  if (!asString(params.lawyerLicenseId)) {
    failures.push({
      code: "adr-o1-d9-user-selected-lawyer-required",
      parameter: "lawyerLicenseId",
      message: "ADR O1/D9 requires the user-selected lawyer's licence id",
    });
  }
  if (!asString(params.honninSentakuShoko)) {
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
      message: "ADR O1/D9 requires explicit per-operation user consent",
    });
  }
  if (params.referralFeeCharged !== false) {
    failures.push({
      code: "referral-fee-strictly-prohibited",
      parameter: "referralFeeCharged",
      message: "referralFeeCharged must strictly be false in every jurisdiction",
    });
  }
  if (params.licenseVerified !== true) {
    failures.push({
      code: "licensed-reviewer-unverified",
      parameter: "licenseVerified",
      message: "Assigned lawyer must pass licence verification (:req/licence-verified)",
    });
  }
  const targetJurisdiction = asString(params.targetJurisdiction);
  if ((targetJurisdiction === "JPN" || params.o9JimushoNaiGentei === false) && params.o9JimushoNaiGentei !== true) {
    failures.push({
      code: "d9-jpn-o9-jimusho-gai-ihan",
      parameter: "o9JimushoNaiGentei",
      message: "B10-6910-001 (JPN O9) requires firm-internal boundary (o9JimushoNaiGentei=true)",
    });
  }
  failures.push(...validateChokaiShikko(params.chokaiJotai, params.chokaiKokuchiAt, params.evaluatedAt));
  failures.push(...validateGaibuKensho(params.gaibuKenshoJotai));
  return failures;
}

// B10-6910-N01: an AnkenShomei must be matter-bound and carry a valid attestation window.
export function validateAnkenShomeiRecord(
  params: Record<string, unknown>,
  catalog?: JurisdictionCatalog,
): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  const id = asString(params.entityId);
  if (/^\[.*\]$/.test(id)) {
    return [
      {
        code: "shomei-hadaka-tuple-kyohi",
        parameter: "entityId",
        message: `Bare tuple attestation ${JSON.stringify(id)} is rejected fail-closed; AnkenShomei with caseId and expiresAt is required`,
      },
    ];
  }
  if (!asString(params.caseId)) {
    failures.push({ code: "shomei-keishiki-fubi", parameter: "caseId", message: "B10-6910-N01 requires matter-bound caseId on AnkenShomei" });
  }
  const jurisdiction = asString(params.jurisdiction);
  if (catalog && !catalog.jurisdictions.has(jurisdiction)) {
    failures.push({
      code: "jurisdiction-uncatalogued-fail-closed",
      parameter: "jurisdiction",
      message: `Jurisdiction ${JSON.stringify(jurisdiction)} is not catalogued`,
    });
  }
  const kind = asString(params.shomeiKind);
  if (kind !== "service" && kind !== "revenue") {
    failures.push({ code: "shomei-keishiki-fubi", parameter: "shomeiKind", message: `shomeiKind must be service or revenue, got ${JSON.stringify(kind)}` });
  }
  const rawMode = asString(params.mode);
  const mode = normalizeModeCode(rawMode);
  if (/^\[.*\]$/.test(rawMode) || /^\[.*\]$/.test(mode)) {
    failures.push({
      code: "shomei-hadaka-tuple-kyohi",
      parameter: "mode",
      message: "Bare tuple attestations are rejected fail-closed",
    });
  }
  if (!mode) {
    failures.push({ code: "shomei-keishiki-fubi", parameter: "mode", message: "AnkenShomei requires a mode" });
  }
  const attestedMs = parseIso8601Ms(params.attestedAt);
  const expiresMs = parseIso8601Ms(params.expiresAt);
  if (attestedMs === null || expiresMs === null || attestedMs > expiresMs) {
    failures.push({ code: "shomei-keishiki-fubi", parameter: "expiresAt", message: "AnkenShomei has an invalid attestedAt/expiresAt window" });
  }
  if (catalog && (kind === "service" || kind === "revenue") && catalog.jurisdictions.has(jurisdiction)) {
    const verdict = resolveCatalogVerdict(catalog, jurisdiction, kind, mode).verdict;
    if (verdict !== "conditional") {
      failures.push({
        code: "shomei-conditional-only",
        parameter: "mode",
        message: `AnkenShomei may only unlock 'conditional' verdicts; (${jurisdiction}, ${kind}, ${mode}) is ${JSON.stringify(verdict)}`,
      });
    }
  }
  return failures;
}

// B10-6910-N01: when a case references an AnkenShomei, it must belong to that case and be unexpired.
export function validateShomeiBinding(
  caseId: string,
  shomeiId: string,
  evaluatedAt: unknown,
  shomei: Record<string, unknown> | undefined,
): ValidationFailure[] {
  const id = shomeiId.trim();
  if (/^\[.*\]$/.test(id)) {
    return [
      {
        code: "shomei-hadaka-tuple-kyohi",
        parameter: "shomeiId",
        message: `Bare tuple attestation ${JSON.stringify(id)} is rejected fail-closed; AnkenShomei with caseId and expiresAt is required`,
      },
    ];
  }
  if (!shomei) {
    return [{ code: "shomei-mi-toroku", parameter: "shomeiId", message: `AnkenShomei ${JSON.stringify(id)} is not registered` }];
  }
  if (asString(shomei.caseId) !== caseId) {
    return [
      {
        code: "shomei-anken-oudan-replay",
        parameter: "shomeiId",
        message: `B10-6910-N01 cross-matter replay refused: AnkenShomei ${id} is bound to ${JSON.stringify(shomei.caseId)}, not ${JSON.stringify(caseId)}`,
      },
    ];
  }
  const expiresMs = parseIso8601Ms(shomei.expiresAt);
  const evalMs = parseIso8601Ms(evaluatedAt);
  if (expiresMs === null || evalMs === null || evalMs > expiresMs) {
    return [
      {
        code: "shomei-kigen-gire",
        parameter: "evaluatedAt",
        message: `AnkenShomei ${id} expired at ${asString(shomei.expiresAt)} for evaluatedAt=${JSON.stringify(evaluatedAt)}`,
      },
    ];
  }
  const attestedMs = parseIso8601Ms(shomei.attestedAt);
  if (attestedMs === null || attestedMs > evalMs) {
    return [
      {
        code: "shomei-mirai-hizuke",
        parameter: "evaluatedAt",
        message: `AnkenShomei ${id} is not dated at or before evaluatedAt=${JSON.stringify(evaluatedAt)}`,
      },
    ];
  }
  return [];
}

export function validateLegalSupportCase(
  params: Record<string, unknown>,
  lookupShomei: (id: string) => Record<string, unknown> | undefined,
): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  const yakuwari = asString(params.yakuwari);
  if (yakuwari !== "" && !CANONICAL_YAKUWARI.has(yakuwari)) {
    failures.push({
      code: "rinri-shoheki-michi-yakuwari",
      parameter: "yakuwari",
      message: `Role ${JSON.stringify(yakuwari)} is not one of the 6 canonical Japanese romaji roles`,
    });
  }
  failures.push(...validateChokaiShikko(params.chokaiJotai, params.chokaiKokuchiAt, params.evaluatedAt));
  failures.push(...validateGaibuKensho(params.gaibuKenshoJotai));
  const shomeiId = asString(params.shomeiId);
  if (shomeiId !== "") {
    failures.push(...validateShomeiBinding(asString(params.entityId), shomeiId, params.evaluatedAt, lookupShomei(shomeiId)));
  }
  return failures;
}
