export const REPO_FULL_NAME = "cloud-itonami/app-itonami-cloud-itonami-isic-6910-legalsupport" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-cloud-itonami-isic-691-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.isic6910legalsupport" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiCloudItonamiIsic6910Legals" as const;
export const ONTOLOGY_DISPLAY_NAME = "Governed AI Legal-Document & Procedure Support" as const;
export const ONTOLOGY_SUMMARY = "Ontology for a jurisdiction-gated, referral-fee-free AI legal-document and procedure-support service (ISIC Rev.5 6910) built on the itonami actor pattern with a LegalSupportGovernor oversight layer." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "isic6910LegalsupportToRepositoryAnchor",
    "fromObject": "LegalJurisdiction",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "isic6910LegalsupportToCanonicalParent",
    "fromObject": "LegalJurisdiction",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 8 as const;
export const SDK_PACKAGE_NAME = "@itonami/isic-6910-legalsupport-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "LegalJurisdiction": "entityId",
  "JurisdictionRule": "entityId",
  "LegalSupportCase": "entityId",
  "DocumentAssemblyDraft": "entityId",
  "LicensedLawyerHandoff": "entityId",
  "GovernorDecisionReceipt": "entityId",
  "AnkenShomei": "entityId",
  "RinriShohekiKensa": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "create-jurisdiction-rule": {
    "objectType": "JurisdictionRule",
    "primaryKey": "entityId"
  },
  "create-legal-support-case": {
    "objectType": "LegalSupportCase",
    "primaryKey": "entityId"
  },
  "create-document-assembly-draft": {
    "objectType": "DocumentAssemblyDraft",
    "primaryKey": "entityId"
  },
  "create-licensed-lawyer-handoff": {
    "objectType": "LicensedLawyerHandoff",
    "primaryKey": "entityId"
  },
  "record-governor-decision-receipt": {
    "objectType": "GovernorDecisionReceipt",
    "primaryKey": "entityId"
  },
  "modify-legal-support-case": {
    "objectType": "LegalSupportCase",
    "primaryKey": "entityId"
  },
  "create-anken-shomei": {
    "objectType": "AnkenShomei",
    "primaryKey": "entityId"
  },
  "create-rinri-shoheki-kensa": {
    "objectType": "RinriShohekiKensa",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
