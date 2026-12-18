import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { AnkenShomei } from './AnkenShomei.js';
import type { RinriShohekiKensa } from './RinriShohekiKensa.js';
import type { DocumentAssemblyDraft } from './DocumentAssemblyDraft.js';
import type { LicensedLawyerHandoff } from './LicensedLawyerHandoff.js';
import type { GovernorDecisionReceipt } from './GovernorDecisionReceipt.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace LegalSupportCase {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'caseStatus'
    | 'caseTitle'
    | 'chokaiJotai'
    | 'chokaiKokuchiAt'
    | 'closedAt'
    | 'createdAt'
    | 'disputeArisen'
    | 'documentType'
    | 'egressPermitted'
    | 'entityId'
    | 'evaluatedAt'
    | 'executionMode'
    | 'gaibuKenshoJotai'
    | 'governanceStatus'
    | 'jurisdiction'
    | 'knownGapsSlaMaxNichi'
    | 'ontologyVerificationState'
    | 'openedAt'
    | 'repositoryAnchorId'
    | 'revenueModelCode'
    | 'serviceMode'
    | 'shomeiId'
    | 'updatedAt'
    | 'urgencyLevel'
    | 'validationDigest'
    | 'yakuwari';

  export interface Links {
    readonly ankenShomeiRecords: AnkenShomei.ObjectSet;
    readonly assemblyDrafts: DocumentAssemblyDraft.ObjectSet;
    readonly governingReceipt: $SingleLinkAccessor<GovernorDecisionReceipt>;
    readonly lawyerHandoffs: LicensedLawyerHandoff.ObjectSet;
    readonly rinriShohekiKensaRecords: RinriShohekiKensa.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CaseStatus'
     */
    readonly caseStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CaseTitle'
     */
    readonly caseTitle: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChokaiJotai'
     */
    readonly chokaiJotai: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChokaiKokuchiAt'
     */
    readonly chokaiKokuchiAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ClosedAt'
     */
    readonly closedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DisputeArisen'
     */
    readonly disputeArisen: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DocumentType'
     */
    readonly documentType: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EntityId'
     */
    readonly entityId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'EvaluatedAt'
     */
    readonly evaluatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GaibuKenshoJotai'
     */
    readonly gaibuKenshoJotai: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Jurisdiction'
     */
    readonly jurisdiction: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KnownGapsSlaMaxNichi'
     */
    readonly knownGapsSlaMaxNichi: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OpenedAt'
     */
    readonly openedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevenueModelCode'
     */
    readonly revenueModelCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ServiceMode'
     */
    readonly serviceMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShomeiId'
     */
    readonly shomeiId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UrgencyLevel'
     */
    readonly urgencyLevel: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Yakuwari'
     */
    readonly yakuwari: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<LegalSupportCase, LegalSupportCase.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof LegalSupportCase.Props = keyof LegalSupportCase.Props,
  > = $Osdk.Instance<LegalSupportCase, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof LegalSupportCase.Props = keyof LegalSupportCase.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface LegalSupportCase extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'LegalSupportCase';
  primaryKeyApiName: 'entityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: LegalSupportCase.ObjectSet;
    props: LegalSupportCase.Props;
    linksType: LegalSupportCase.Links;
    strictProps: LegalSupportCase.StrictProps;
    requiredProps: 'entityId';
    apiName: 'LegalSupportCase';
    description: 'A user-initiated legal-document or procedure-support engagement tracked through the itonami advisor-governor lifecycle.';
    displayName: 'Legal Support Case';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      ankenShomeiRecords: $ObjectMetadata.Link<AnkenShomei, true>;
      assemblyDrafts: $ObjectMetadata.Link<DocumentAssemblyDraft, true>;
      governingReceipt: $ObjectMetadata.Link<GovernorDecisionReceipt, false>;
      lawyerHandoffs: $ObjectMetadata.Link<LicensedLawyerHandoff, true>;
      rinriShohekiKensaRecords: $ObjectMetadata.Link<RinriShohekiKensa, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'entityId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CaseStatus'
       */
      caseStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CaseTitle'
       */
      caseTitle: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChokaiJotai'
       */
      chokaiJotai: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChokaiKokuchiAt'
       */
      chokaiKokuchiAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ClosedAt'
       */
      closedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DisputeArisen'
       */
      disputeArisen: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DocumentType'
       */
      documentType: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EntityId'
       */
      entityId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EvaluatedAt'
       */
      evaluatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GaibuKenshoJotai'
       */
      gaibuKenshoJotai: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Jurisdiction'
       */
      jurisdiction: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KnownGapsSlaMaxNichi'
       */
      knownGapsSlaMaxNichi: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OpenedAt'
       */
      openedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevenueModelCode'
       */
      revenueModelCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ServiceMode'
       */
      serviceMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShomeiId'
       */
      shomeiId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UrgencyLevel'
       */
      urgencyLevel: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Yakuwari'
       */
      yakuwari: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.LegalSupportCase';
    status: 'ACTIVE';
    titleProperty: 'entityId';
    type: 'object';
    visibility: undefined;
  };
}

export const LegalSupportCase = {
  type: 'object',
  apiName: 'LegalSupportCase',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.LegalSupportCase',
  },
} satisfies LegalSupportCase & { internalDoNotUseMetadata: { rid: string } } as LegalSupportCase;
