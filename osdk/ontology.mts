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
// Enforces Green-Cross Security (egressPermitted: false default) and Credential Cards
// (credentialCardRef only; never raw secret material).
export const legalSupportCase = defineObject({
  apiName: "LegalSupportCase",
  displayName: "Legal Support Case",
  pluralDisplayName: "Legal Support Cases",
  description:
    "Governed legal-document and procedure support case bound to a catalogued jurisdiction, permitted revenue policy, Green-Cross egress gate, and credentialCardRef.",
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

// 7. LicensedLawyerHandoff — ADR O1/D9 user-selected licensed lawyer handoff record.
// Strictly referralFeeTaken: false and requires explicit user consent + same-jurisdiction licence.
export const licensedLawyerHandoff = defineObject({
  apiName: "LicensedLawyerHandoff",
  displayName: "Licensed Lawyer Handoff",
  pluralDisplayName: "Licensed Lawyer Handoffs",
  description:
    "User-initiated handoff to a user-selected licensed lawyer with explicit per-operation consent and zero referral fee.",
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

// ActionTypes enforcing LegalSupportAdvisor ⊣ LegalSupportGovernor fail-closed governance,
// Green-Cross Security (ADR-2608130100), and Credential Cards (ADR-0093).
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
