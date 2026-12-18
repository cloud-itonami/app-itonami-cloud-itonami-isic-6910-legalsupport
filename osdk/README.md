<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-cloud-itonami-isic-6910-legalsupport — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-cloud-itonami-isic-691-v1`
- **Display Name**: Governed AI Legal-Document & Procedure Support
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `isic6910LegalsupportToRepositoryAnchor` -> `gov.RepositoryAnchor`, `isic6910LegalsupportToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 8 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `LegalJurisdiction` (PK: `entityId`) — Catalogued ISO-3166 alpha-3 or sub-national jurisdiction code from blueprint.edn with fail-closed default for uncatalogued regions.
- `JurisdictionRule` (PK: `entityId`) — Primary or secondary statutory or bar rule from schema/jurisdiction-rule.edn governing admissibility of document assembly in a given jurisdiction.
- `LegalSupportCase` (PK: `entityId`) — A user-initiated legal-document or procedure-support engagement tracked through the itonami advisor-governor lifecycle.
- `DocumentAssemblyDraft` (PK: `entityId`) — AI-generated draft of a legal document produced by the LegalSupportAdvisor for a given case.
- `LicensedLawyerHandoff` (PK: `entityId`) — Record of a referral from the platform to a licensed lawyer for cases requiring professional legal practice.
- `GovernorDecisionReceipt` (PK: `entityId`) — Immutable audit-ledger entry recording a LegalSupportGovernor decision on a case or rule.
