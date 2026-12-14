// Palantir Foundry OSDK (@osdk/maker@0.94.0) domain ontology for
// cloud-itonami/app-itonami-cloud-itonami-isic-6910-legalsupport.
// Derived from blueprint.edn, schema/jurisdiction-rule.edn,
// docs/adr/0001-awai-legal-matching-scope.md (O1/D9), Green-Cross Security
// (ADR-2608130100), and Credential Cards (ADR-0093).
import {
  defineCreateObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const bool = () => ({ type: "boolean" as const });

// 1. LegalJurisdiction — the 15 catalogued ISO-3166 / sub-national codes from blueprint.edn
// (JPN, GBR, DEU, FRA, USA, USA-DC, USA-AZ, USA-UT, KOR, AUS, CAN-ON, IND, SGP, BRA, NLD).
// Uncatalogued jurisdictions are fail-closed (never marked admissible).
export const legalJurisdiction = defineObject({
  apiName: "LegalJurisdiction",
  displayName: "Legal Jurisdiction",
  pluralDisplayName: "Legal Jurisdictions",
  description:
    "Catalogued ISO-3166 alpha-3 or sub-national jurisdiction code from blueprint.edn with fail-closed default.",
  primaryKeyPropertyApiName: "jurisdictionCode",
  titlePropertyApiName: "jurisdictionCode",
  properties: {
    jurisdictionCode: str(),
    countryAlpha3: str(),
    catalogued: bool(),
    catalogStatus: str(),
    failClosedDefault: bool(),
    notes: str(),
  },
});

// 2. JurisdictionRule — primary/secondary statutory or bar rule from schema/jurisdiction-rule.edn.
export const jurisdictionRule = defineObject({
  apiName: "JurisdictionRule",
  displayName: "Jurisdiction Rule",
  pluralDisplayName: "Jurisdiction Rules",
  description: "Statutory or bar-association rule governing legal-support admissibility.",
  primaryKeyPropertyApiName: "ruleId",
  titlePropertyApiName: "ruleTitle",
  properties: {
    ruleId: str(),
    jurisdiction: str(),
    ruleTitle: str(),
    instrument: str(),
    verification: str(),
    verified: bool(),
    establishedDate: str(),
    retrievedAt: str(),
    summary: str(),
    topic: str(),
  },
});

// 3. JurisdictionVerdict — admissibility verdict for a (jurisdiction, modeKind, mode) tuple.
export const jurisdictionVerdict = defineObject({
  apiName: "JurisdictionVerdict",
  displayName: "Jurisdiction Verdict",
  pluralDisplayName: "Jurisdiction Verdicts",
  description:
    "Jurisdiction-gated admissibility verdict (admissible | conditional | prohibited | unsettled).",
  primaryKeyPropertyApiName: "verdictId",
  titlePropertyApiName: "mode",
  properties: {
    verdictId: str(),
    jurisdiction: str(),
    ruleId: str(),
    modeKind: str(),
    mode: str(),
    verdict: str(),
    basis: str(),
    basisCount: int(),
    condition: str(),
  },
});

// 4. RevenueGatePolicy — permitted vs refused-by-design revenue models from blueprint.edn.
export const revenueGatePolicy = defineObject({
  apiName: "RevenueGatePolicy",
  displayName: "Revenue Gate Policy",
  pluralDisplayName: "Revenue Gate Policies",
  description:
    "Revenue model admissibility gate enforcing referral-fee-free operation across all jurisdictions.",
  primaryKeyPropertyApiName: "policyId",
  titlePropertyApiName: "revenueModelCode",
  properties: {
    policyId: str(),
    revenueModelCode: str(),
    permittedByDesign: bool(),
    rationale: str(),
  },
});

// 5. LegalSupportCase — governed legal document / procedure support case.
// Enforces Green-Cross Security (egressPermitted: false default), Credential Cards
// (credentialCardRef only; never raw secret material), matter-bound/expiry-bound
// AnkenShomei (B10-6910-N01), S42.9.27 disciplinary hold (N03), external verification
// fail-closed (004), known-gaps freshness SLA (005), and 6-role Japanese romaji
// ethical-wall boundaries (yakuwari).
export const legalSupportCase = defineObject({
  apiName: "LegalSupportCase",
  displayName: "Legal Support Case",
  pluralDisplayName: "Legal Support Cases",
  description:
    "Governed legal-document and procedure support case bound to a catalogued jurisdiction, permitted revenue policy, Green-Cross egress gate, credentialCardRef, matter-bound shomei, and canonical romaji yakuwari.",
  primaryKeyPropertyApiName: "caseId",
  titlePropertyApiName: "caseId",
  properties: {
    caseId: str(),
    jurisdiction: str(),
    documentType: str(),
    serviceMode: str(),
    revenuePolicyId: str(),
    revenueModelCode: str(),
    disputeArisen: bool(),
    egressPermitted: bool(),
    credentialCardRef: str(),
    status: str(),
    yakuwari: str(),
    shomeiId: str(),
    evaluatedAt: str(),
    chokaiJotai: str(),
    chokaiKokuchiAt: str(),
    gaibuKenshoJotai: str(),
    knownGapsSlaMaxNichi: int(),
  },
});

// 6. DocumentAssemblyDraft — proposed legal document draft (effect strictly :propose).
export const documentAssemblyDraft = defineObject({
  apiName: "DocumentAssemblyDraft",
  displayName: "Document Assembly Draft",
  pluralDisplayName: "Document Assembly Drafts",
  description:
    "Assembled legal document draft proposed for licensed lawyer review; never files, submits, or actuates.",
  primaryKeyPropertyApiName: "draftId",
  titlePropertyApiName: "templateCode",
  properties: {
    draftId: str(),
    caseId: str(),
    templateCode: str(),
    assembledBy: str(),
    effectMode: str(),
    readyForLawyerReview: bool(),
  },
});

// 7. LicensedLawyerHandoff — ADR O1/D9 (B10-6910-001) user-selected licensed lawyer handoff record.
// Strictly enforces honninSentakuShoko, kohoSuisenNashi=true, mukakoSoshin=true,
// referralFeeTaken=false, userConsentRecorded=true, JPN O9 o9JimushoNaiGentei=true,
// S42.9.27 chokaiJotai/chokaiKokuchiAt immediate hold, and 004 gaibuKenshoJotai fail-closed.
export const licensedLawyerHandoff = defineObject({
  apiName: "LicensedLawyerHandoff",
  displayName: "Licensed Lawyer Handoff",
  pluralDisplayName: "Licensed Lawyer Handoffs",
  description:
    "User-initiated handoff to a user-selected licensed lawyer with B10-6910-001 D9 fail-closed guards, explicit per-operation consent, zero referral fee, and S42.9.27 revocation check.",
  primaryKeyPropertyApiName: "handoffId",
  titlePropertyApiName: "handoffId",
  properties: {
    handoffId: str(),
    caseId: str(),
    userSelectedLawyerId: str(),
    lawyerJurisdiction: str(),
    licenseVerified: bool(),
    userConsentRecorded: bool(),
    amendmentStatus: str(),
    referralFeeTaken: bool(),
    honninSentakuShoko: str(),
    kohoSuisenNashi: bool(),
    mukakoSoshin: bool(),
    o9JimushoNaiGentei: bool(),
    chokaiJotai: str(),
    chokaiKokuchiAt: str(),
    gaibuKenshoJotai: str(),
    evaluatedAt: str(),
  },
});

// 8. GovernorDecisionReceipt — auditable LegalSupportAdvisor ⊣ LegalSupportGovernor decision ledger entry.
export const governorDecisionReceipt = defineObject({
  apiName: "GovernorDecisionReceipt",
  displayName: "Governor Decision Receipt",
  pluralDisplayName: "Governor Decision Receipts",
  description:
    "Audit receipt recording LegalSupportAdvisor or LegalSupportGovernor gating decisions and citations.",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "decision",
  properties: {
    receiptId: str(),
    caseId: str(),
    actorKind: str(),
    decision: str(),
    egressPermitted: bool(),
    citations: str(),
    recordedAt: str(),
  },
});

// 9. AnkenShomei — B10-6910-N01 matter-bound and expiry-bound conditional attestation.
// Replaces bare [kind mode] tuples; rejects cross-matter replay and expired attestations fail-closed.
export const ankenShomei = defineObject({
  apiName: "AnkenShomei",
  displayName: "Anken Shomei",
  pluralDisplayName: "Anken Shomei",
  description:
    "Matter-bound and expiry-bound conditional attestation ({caseId, shomeiKind, mode, attestedAt, expiresAt}) preventing cross-matter replay (B10-6910-N01).",
  primaryKeyPropertyApiName: "shomeiId",
  titlePropertyApiName: "shomeiId",
  properties: {
    shomeiId: str(),
    caseId: str(),
    jurisdiction: str(),
    shomeiKind: str(),
    mode: str(),
    attestedAt: str(),
    expiresAt: str(),
    status: str(),
  },
});

// 10. RinriShohekiKensa — multi-role ethical wall and exclusive-practice boundary check
// across the 6 canonical Japanese romaji roles (bengo-soudan, bengo-bengoshi,
// horitsu-jimusho, saiban, kensatsu, gyosei-tetsuzuki).
export const rinriShohekiKensa = defineObject({
  apiName: "RinriShohekiKensa",
  displayName: "Rinri Shoheki Kensa",
  pluralDisplayName: "Rinri Shoheki Kensa",
  description:
    "Multi-role ethical wall and exclusive-practice boundary verification across the 6 canonical Japanese romaji roles.",
  primaryKeyPropertyApiName: "kensaId",
  titlePropertyApiName: "yakuwari",
  properties: {
    kensaId: str(),
    caseId: str(),
    yakuwari: str(),
    taishoYakuwari: str(),
    kenmuYakuwari: str(),
    dokusenKoi: str(),
    serviceMode: str(),
    disputeArisen: bool(),
    jimushoId: str(),
    taishoJimushoId: str(),
    aitegataKanyo: bool(),
    kakuriTaisho: bool(),
    eachOperationDoi: bool(),
    recordedAt: str(),
  },
});

// LinkTypes connecting the domain graph.
export const linkJurisdictionRules = defineLink({
  apiName: "jurisdiction-to-rules",
  one: { object: legalJurisdiction, metadata: { apiName: "jurisdictionRules" } },
  toMany: { object: jurisdictionRule, metadata: { apiName: "legalJurisdiction" } },
  manyForeignKeyProperty: "jurisdiction",
});

export const linkJurisdictionVerdicts = defineLink({
  apiName: "jurisdiction-to-verdicts",
  one: { object: legalJurisdiction, metadata: { apiName: "jurisdictionVerdicts" } },
  toMany: { object: jurisdictionVerdict, metadata: { apiName: "legalJurisdiction" } },
  manyForeignKeyProperty: "jurisdiction",
});

export const linkRuleVerdicts = defineLink({
  apiName: "rule-to-verdicts",
  one: { object: jurisdictionRule, metadata: { apiName: "supportingVerdicts" } },
  toMany: { object: jurisdictionVerdict, metadata: { apiName: "primaryRule" } },
  manyForeignKeyProperty: "ruleId",
});

export const linkJurisdictionCases = defineLink({
  apiName: "jurisdiction-to-cases",
  one: { object: legalJurisdiction, metadata: { apiName: "legalSupportCases" } },
  toMany: { object: legalSupportCase, metadata: { apiName: "legalJurisdiction" } },
  manyForeignKeyProperty: "jurisdiction",
});

export const linkPolicyCases = defineLink({
  apiName: "revenue-policy-to-cases",
  one: { object: revenueGatePolicy, metadata: { apiName: "governedCases" } },
  toMany: { object: legalSupportCase, metadata: { apiName: "revenueGatePolicy" } },
  manyForeignKeyProperty: "revenuePolicyId",
});

export const linkCaseDrafts = defineLink({
  apiName: "case-to-drafts",
  one: { object: legalSupportCase, metadata: { apiName: "documentAssemblyDrafts" } },
  toMany: { object: documentAssemblyDraft, metadata: { apiName: "legalSupportCase" } },
  manyForeignKeyProperty: "caseId",
});

export const linkCaseHandoffs = defineLink({
  apiName: "case-to-handoffs",
  one: { object: legalSupportCase, metadata: { apiName: "licensedLawyerHandoffs" } },
  toMany: { object: licensedLawyerHandoff, metadata: { apiName: "legalSupportCase" } },
  manyForeignKeyProperty: "caseId",
});

export const linkCaseReceipts = defineLink({
  apiName: "case-to-receipts",
  one: { object: legalSupportCase, metadata: { apiName: "governorDecisionReceipts" } },
  toMany: { object: governorDecisionReceipt, metadata: { apiName: "legalSupportCase" } },
  manyForeignKeyProperty: "caseId",
});

export const linkCaseShomei = defineLink({
  apiName: "case-to-shomei",
  one: { object: legalSupportCase, metadata: { apiName: "ankenShomeiRecords" } },
  toMany: { object: ankenShomei, metadata: { apiName: "legalSupportCase" } },
  manyForeignKeyProperty: "caseId",
});

export const linkCaseRinriShoheki = defineLink({
  apiName: "case-to-rinri-shoheki",
  one: { object: legalSupportCase, metadata: { apiName: "rinriShohekiKensaRecords" } },
  toMany: { object: rinriShohekiKensa, metadata: { apiName: "legalSupportCase" } },
  manyForeignKeyProperty: "caseId",
});

// ActionTypes enforcing LegalSupportAdvisor ⊣ LegalSupportGovernor fail-closed governance,
// Green-Cross Security (ADR-2608130100), Credential Cards (ADR-0093), B10-6910-N01/001,
// S42.9.27 disciplinary hold, and 6-role Japanese romaji ethical walls.
export const createLegalSupportCase = defineCreateObjectAction({
  objectType: legalSupportCase,
  apiName: "create-legal-support-case",
  displayName: "Create Legal Support Case",
  primaryKeyOption: "userInput",
});

export const modifyLegalSupportCase = defineModifyObjectAction({
  objectType: legalSupportCase,
  apiName: "modify-legal-support-case",
  displayName: "Modify Legal Support Case",
});

export const createDocumentAssemblyDraft = defineCreateObjectAction({
  objectType: documentAssemblyDraft,
  apiName: "create-document-assembly-draft",
  displayName: "Create Document Assembly Draft",
  primaryKeyOption: "userInput",
});

export const createLicensedLawyerHandoff = defineCreateObjectAction({
  objectType: licensedLawyerHandoff,
  apiName: "create-licensed-lawyer-handoff",
  displayName: "Create Licensed Lawyer Handoff",
  primaryKeyOption: "userInput",
});

export const recordGovernorDecisionReceipt = defineCreateObjectAction({
  objectType: governorDecisionReceipt,
  apiName: "record-governor-decision-receipt",
  displayName: "Record Governor Decision Receipt",
  primaryKeyOption: "userInput",
});

export const createAnkenShomei = defineCreateObjectAction({
  objectType: ankenShomei,
  apiName: "create-anken-shomei",
  displayName: "Create Anken Shomei",
  primaryKeyOption: "userInput",
});

export const createRinriShohekiKensa = defineCreateObjectAction({
  objectType: rinriShohekiKensa,
  apiName: "create-rinri-shoheki-kensa",
  displayName: "Create Rinri Shoheki Kensa",
  primaryKeyOption: "userInput",
});

export const createJurisdictionRule = defineCreateObjectAction({
  objectType: jurisdictionRule,
  apiName: "create-jurisdiction-rule",
  displayName: "Create Jurisdiction Rule",
  primaryKeyOption: "userInput",
});

export const createJurisdictionVerdict = defineCreateObjectAction({
  objectType: jurisdictionVerdict,
  apiName: "create-jurisdiction-verdict",
  displayName: "Create Jurisdiction Verdict",
  primaryKeyOption: "userInput",
});

export const createRevenueGatePolicy = defineCreateObjectAction({
  objectType: revenueGatePolicy,
  apiName: "create-revenue-gate-policy",
  displayName: "Create Revenue Gate Policy",
  primaryKeyOption: "userInput",
});
