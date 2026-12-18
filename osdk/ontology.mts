import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objLegalJurisdiction = defineObject({
  apiName: "LegalJurisdiction",
  displayName: "Legal Jurisdiction",
  pluralDisplayName: "Legal Jurisdictions",
  description: "Catalogued ISO-3166 alpha-3 or sub-national jurisdiction code from blueprint.edn with fail-closed default for uncatalogued regions.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    jurisdictionCode: str(),
    countryAlpha3: str(),
    catalogued: bool(),
    catalogStatus: str(),
    failClosedDefault: bool(),
    notes: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objJurisdictionRule = defineObject({
  apiName: "JurisdictionRule",
  displayName: "Jurisdiction Rule",
  pluralDisplayName: "Jurisdiction Rules",
  description: "Primary or secondary statutory or bar rule from schema/jurisdiction-rule.edn governing admissibility of document assembly in a given jurisdiction.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    ruleCode: str(),
    ruleType: str(),
    statutoryCitation: str(),
    admissibilityThreshold: dbl(),
    enforcementLevel: str(),
    effectiveDate: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objLegalSupportCase = defineObject({
  apiName: "LegalSupportCase",
  displayName: "Legal Support Case",
  pluralDisplayName: "Legal Support Cases",
  description: "A user-initiated legal-document or procedure-support engagement tracked through the itonami advisor-governor lifecycle.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    caseTitle: str(),
    caseStatus: str(),
    documentType: str(),
    urgencyLevel: int(),
    openedAt: ts(),
    closedAt: ts(),
    // AWAI-4174: 6-role romaji yakuwari, matter-bound AnkenShomei ref (B10-6910-N01),
    // S42.9.27 disciplinary hold (N03), 004 external verification fail-closed, 005 freshness SLA.
    jurisdiction: str(),
    serviceMode: str(),
    revenueModelCode: str(),
    disputeArisen: bool(),
    yakuwari: str(),
    shomeiId: str(),
    evaluatedAt: ts(),
    chokaiJotai: str(),
    chokaiKokuchiAt: ts(),
    gaibuKenshoJotai: str(),
    knownGapsSlaMaxNichi: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objDocumentAssemblyDraft = defineObject({
  apiName: "DocumentAssemblyDraft",
  displayName: "Document Assembly Draft",
  pluralDisplayName: "Document Assembly Drafts",
  description: "AI-generated draft of a legal document produced by the LegalSupportAdvisor for a given case.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    draftVersion: int(),
    assemblyTimestamp: ts(),
    completenessScore: dbl(),
    requiresLawyerReview: bool(),
    templateId: str(),
    reviewStatus: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objLicensedLawyerHandoff = defineObject({
  apiName: "LicensedLawyerHandoff",
  displayName: "Licensed Lawyer Handoff",
  pluralDisplayName: "Licensed Lawyer Handoffs",
  description: "Record of a referral from the platform to a licensed lawyer for cases requiring professional legal practice.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    handoffTimestamp: ts(),
    referralFeeCharged: bool(),
    lawyerLicenseId: str(),
    handoffReason: str(),
    acknowledged: bool(),
    // AWAI-4174 / B10-6910-001 (D9): user-selected lawyer evidence, no candidate ranking,
    // unmodified transmission, explicit consent, JPN O9 firm-internal boundary, S42.9.27 hold, 004 fail-closed.
    caseId: str(),
    licenseVerified: bool(),
    honninSentakuShoko: str(),
    kohoSuisenNashi: bool(),
    mukakoSoshin: bool(),
    userConsentRecorded: bool(),
    targetJurisdiction: str(),
    o9JimushoNaiGentei: bool(),
    chokaiJotai: str(),
    chokaiKokuchiAt: ts(),
    gaibuKenshoJotai: str(),
    evaluatedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objGovernorDecisionReceipt = defineObject({
  apiName: "GovernorDecisionReceipt",
  displayName: "Governor Decision Receipt",
  pluralDisplayName: "Governor Decision Receipts",
  description: "Immutable audit-ledger entry recording a LegalSupportGovernor decision on a case or rule.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    decisionTimestamp: ts(),
    decisionOutcome: str(),
    governorActorId: str(),
    auditHash: str(),
    rationale: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

// AWAI-4174 / B10-6910-N01: matter-bound and expiry-bound conditional attestation.
// Replaces bare [kind mode] tuples; cross-matter replay and expired attestations fail closed.
export const objAnkenShomei = defineObject({
  apiName: "AnkenShomei",
  displayName: "Anken Shomei",
  pluralDisplayName: "Anken Shomei",
  description: "Matter-bound and expiry-bound conditional attestation ({caseId, shomeiKind, mode, attestedAt, expiresAt}) preventing cross-matter replay (B10-6910-N01).",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    caseId: str(),
    jurisdiction: str(),
    shomeiKind: str(),
    mode: str(),
    attestedAt: ts(),
    expiresAt: ts(),
    status: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

// AWAI-4174: multi-role ethical wall and exclusive-practice boundary check across the 6 canonical
// Japanese romaji roles (bengo-soudan, bengo-bengoshi, horitsu-jimusho, saiban, kensatsu, gyosei-tetsuzuki).
export const objRinriShohekiKensa = defineObject({
  apiName: "RinriShohekiKensa",
  displayName: "Rinri Shoheki Kensa",
  pluralDisplayName: "Rinri Shoheki Kensa",
  description: "Multi-role ethical wall and exclusive-practice boundary verification across the 6 canonical Japanese romaji roles.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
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
    recordedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkCaseShomei = defineLink({
  apiName: "caseBindsShomei",
  one: {
    object: objLegalSupportCase,
    metadata: {
      apiName: "ankenShomeiRecords",
      displayName: "ankenShomeiRecords",
      pluralDisplayName: "ankenShomeiRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objAnkenShomei,
    metadata: {
      apiName: "boundCase",
      displayName: "boundCase",
      pluralDisplayName: "boundCase",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "caseId",
});

export const linkCaseRinriShoheki = defineLink({
  apiName: "caseChecksRinriShoheki",
  one: {
    object: objLegalSupportCase,
    metadata: {
      apiName: "rinriShohekiKensaRecords",
      displayName: "rinriShohekiKensaRecords",
      pluralDisplayName: "rinriShohekiKensaRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objRinriShohekiKensa,
    metadata: {
      apiName: "checkedCase",
      displayName: "checkedCase",
      pluralDisplayName: "checkedCase",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "caseId",
});

export const linkJurisdictionGovernsRule = defineLink({
  apiName: "jurisdictionGovernsRule",
  one: {
    object: objLegalJurisdiction,
    metadata: {
      apiName: "governingRules",
      displayName: "governingRules",
      pluralDisplayName: "governingRules",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objJurisdictionRule,
    metadata: {
      apiName: "governedJurisdictions",
      displayName: "governedJurisdictions",
      pluralDisplayName: "governedJurisdictions",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkCaseProducesDraft = defineLink({
  apiName: "caseProducesDraft",
  one: {
    object: objLegalSupportCase,
    metadata: {
      apiName: "assemblyDrafts",
      displayName: "assemblyDrafts",
      pluralDisplayName: "assemblyDrafts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDocumentAssemblyDraft,
    metadata: {
      apiName: "parentCase",
      displayName: "parentCase",
      pluralDisplayName: "parentCase",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkCaseTriggersHandoff = defineLink({
  apiName: "caseTriggersHandoff",
  one: {
    object: objLegalSupportCase,
    metadata: {
      apiName: "lawyerHandoffs",
      displayName: "lawyerHandoffs",
      pluralDisplayName: "lawyerHandoffs",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objLicensedLawyerHandoff,
    metadata: {
      apiName: "originatingCase",
      displayName: "originatingCase",
      pluralDisplayName: "originatingCase",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkGovernorReviewsCase = defineLink({
  apiName: "governorReviewsCase",
  one: {
    object: objGovernorDecisionReceipt,
    metadata: {
      apiName: "reviewedCases",
      displayName: "reviewedCases",
      pluralDisplayName: "reviewedCases",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objLegalSupportCase,
    metadata: {
      apiName: "governingReceipt",
      displayName: "governingReceipt",
      pluralDisplayName: "governingReceipt",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkRuleConstrainsDraft = defineLink({
  apiName: "ruleConstrainsDraft",
  one: {
    object: objJurisdictionRule,
    metadata: {
      apiName: "constrainingRules",
      displayName: "constrainingRules",
      pluralDisplayName: "constrainingRules",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDocumentAssemblyDraft,
    metadata: {
      apiName: "constrainedDraft",
      displayName: "constrainedDraft",
      pluralDisplayName: "constrainedDraft",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "isic6910LegalsupportToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "isic6910LegalsupportGovernedRecords",
      displayName: "isic6910LegalsupportGovernedRecords",
      pluralDisplayName: "isic6910LegalsupportGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objLegalJurisdiction,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "isic6910LegalsupportToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "isic6910LegalsupportDomainItems",
      displayName: "isic6910LegalsupportDomainItems",
      pluralDisplayName: "isic6910LegalsupportDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objLegalJurisdiction,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionCreateJurisdictionRule = defineCreateObjectAction({
  objectType: objJurisdictionRule,
  apiName: "create-jurisdiction-rule",
  displayName: "Create Jurisdiction Rule",
  description: "Create a new statutory or bar rule for a jurisdiction from schema/jurisdiction-rule.edn.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    ruleCode: reqStr(),
    ruleType: reqStr(),
    statutoryCitation: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCreateLegalSupportCase = defineCreateObjectAction({
  objectType: objLegalSupportCase,
  apiName: "create-legal-support-case",
  displayName: "Create Legal Support Case",
  description: "Open a new legal-document or procedure-support case through the advisor intake pipeline.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    caseTitle: reqStr(),
    caseStatus: reqStr(),
    documentType: reqStr(),
    jurisdiction: reqStr(),
    serviceMode: reqStr(),
    revenueModelCode: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCreateDocumentAssemblyDraft = defineCreateObjectAction({
  objectType: objDocumentAssemblyDraft,
  apiName: "create-document-assembly-draft",
  displayName: "Create Document Assembly Draft",
  description: "Generate an AI document assembly draft for a case using the LegalSupportAdvisor.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    draftVersion: reqInt(),
    assemblyTimestamp: reqTs(),
    completenessScore: reqDbl(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCreateLicensedLawyerHandoff = defineCreateObjectAction({
  objectType: objLicensedLawyerHandoff,
  apiName: "create-licensed-lawyer-handoff",
  displayName: "Create Lawyer Handoff",
  description: "Initiate a referral to a licensed lawyer for a case requiring professional practice.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    handoffTimestamp: reqTs(),
    referralFeeCharged: reqBool(),
    lawyerLicenseId: reqStr(),
    caseId: reqStr(),
    licenseVerified: reqBool(),
    honninSentakuShoko: reqStr(),
    kohoSuisenNashi: reqBool(),
    mukakoSoshin: reqBool(),
    userConsentRecorded: reqBool(),
    targetJurisdiction: reqStr(),
    o9JimushoNaiGentei: reqBool(),
    chokaiJotai: reqStr(),
    gaibuKenshoJotai: reqStr(),
    evaluatedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordGovernorDecisionReceipt = defineCreateObjectAction({
  objectType: objGovernorDecisionReceipt,
  apiName: "record-governor-decision-receipt",
  displayName: "Record Governor Decision",
  description: "Log an immutable governor decision to the audit ledger for a case or rule.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    decisionTimestamp: reqTs(),
    decisionOutcome: reqStr(),
    governorActorId: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionModifyLegalSupportCase = defineModifyObjectAction({
  objectType: objLegalSupportCase,
  apiName: "modify-legal-support-case",
  displayName: "Modify Legal Support Case",
  description: "Update case status, urgency, or governor override flag on an existing case.",
  status: "active",
});

export const actionCreateAnkenShomei = defineCreateObjectAction({
  objectType: objAnkenShomei,
  apiName: "create-anken-shomei",
  displayName: "Create Anken Shomei",
  description: "Register a matter-bound, expiry-bound conditional attestation (B10-6910-N01).",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    caseId: reqStr(),
    jurisdiction: reqStr(),
    shomeiKind: reqChoice(["service", "revenue"]),
    mode: reqStr(),
    attestedAt: reqTs(),
    expiresAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCreateRinriShohekiKensa = defineCreateObjectAction({
  objectType: objRinriShohekiKensa,
  apiName: "create-rinri-shoheki-kensa",
  displayName: "Create Rinri Shoheki Kensa",
  description: "Record a 6-role romaji ethical wall and exclusive-practice boundary check for a case.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    caseId: reqStr(),
    yakuwari: reqChoice(["bengo-soudan", "bengo-bengoshi", "horitsu-jimusho", "saiban", "kensatsu", "gyosei-tetsuzuki"]),
    recordedAt: reqTs(),
    taishoYakuwari: { customParameterType: "string" as const, required: false },
    kenmuYakuwari: { customParameterType: "string" as const, required: false },
    dokusenKoi: { customParameterType: "string" as const, required: false },
    serviceMode: { customParameterType: "string" as const, required: false },
    disputeArisen: { customParameterType: "boolean" as const, required: false },
    jimushoId: { customParameterType: "string" as const, required: false },
    taishoJimushoId: { customParameterType: "string" as const, required: false },
    aitegataKanyo: { customParameterType: "boolean" as const, required: false },
    kakuriTaisho: { customParameterType: "boolean" as const, required: false },
    eachOperationDoi: { customParameterType: "boolean" as const, required: false },
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
