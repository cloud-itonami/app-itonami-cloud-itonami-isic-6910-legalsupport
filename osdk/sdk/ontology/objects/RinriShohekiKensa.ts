import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { LegalSupportCase } from './LegalSupportCase.js';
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

export namespace RinriShohekiKensa {
  export type PropertyKeys =
    | 'aitegataKanyo'
    | 'canonicalTargetId'
    | 'caseId'
    | 'createdAt'
    | 'disputeArisen'
    | 'dokusenKoi'
    | 'eachOperationDoi'
    | 'egressPermitted'
    | 'entityId'
    | 'executionMode'
    | 'governanceStatus'
    | 'jimushoId'
    | 'kakuriTaisho'
    | 'kenmuYakuwari'
    | 'ontologyVerificationState'
    | 'recordedAt'
    | 'repositoryAnchorId'
    | 'serviceMode'
    | 'taishoJimushoId'
    | 'taishoYakuwari'
    | 'updatedAt'
    | 'validationDigest'
    | 'yakuwari';

  export interface Links {
    readonly checkedCase: $SingleLinkAccessor<LegalSupportCase>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AitegataKanyo'
     */
    readonly aitegataKanyo: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CaseId'
     */
    readonly caseId: $PropType['string'] | undefined;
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
     *   display name: 'DokusenKoi'
     */
    readonly dokusenKoi: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EachOperationDoi'
     */
    readonly eachOperationDoi: $PropType['boolean'] | undefined;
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
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'JimushoId'
     */
    readonly jimushoId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KakuriTaisho'
     */
    readonly kakuriTaisho: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KenmuYakuwari'
     */
    readonly kenmuYakuwari: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ServiceMode'
     */
    readonly serviceMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TaishoJimushoId'
     */
    readonly taishoJimushoId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TaishoYakuwari'
     */
    readonly taishoYakuwari: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<RinriShohekiKensa, RinriShohekiKensa.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RinriShohekiKensa.Props = keyof RinriShohekiKensa.Props,
  > = $Osdk.Instance<RinriShohekiKensa, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RinriShohekiKensa.Props = keyof RinriShohekiKensa.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface RinriShohekiKensa extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'RinriShohekiKensa';
  primaryKeyApiName: 'entityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: RinriShohekiKensa.ObjectSet;
    props: RinriShohekiKensa.Props;
    linksType: RinriShohekiKensa.Links;
    strictProps: RinriShohekiKensa.StrictProps;
    requiredProps: 'entityId';
    apiName: 'RinriShohekiKensa';
    description: 'Multi-role ethical wall and exclusive-practice boundary verification across the 6 canonical Japanese romaji roles.';
    displayName: 'Rinri Shoheki Kensa';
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
      checkedCase: $ObjectMetadata.Link<LegalSupportCase, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'entityId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AitegataKanyo'
       */
      aitegataKanyo: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CaseId'
       */
      caseId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'DokusenKoi'
       */
      dokusenKoi: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EachOperationDoi'
       */
      eachOperationDoi: $PropertyDef<'boolean', 'nullable', 'single'>;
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
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'JimushoId'
       */
      jimushoId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KakuriTaisho'
       */
      kakuriTaisho: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KenmuYakuwari'
       */
      kenmuYakuwari: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ServiceMode'
       */
      serviceMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TaishoJimushoId'
       */
      taishoJimushoId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TaishoYakuwari'
       */
      taishoYakuwari: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
    rid: 'ri.RinriShohekiKensa';
    status: 'ACTIVE';
    titleProperty: 'entityId';
    type: 'object';
    visibility: undefined;
  };
}

export const RinriShohekiKensa = {
  type: 'object',
  apiName: 'RinriShohekiKensa',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.RinriShohekiKensa',
  },
} satisfies RinriShohekiKensa & { internalDoNotUseMetadata: { rid: string } } as RinriShohekiKensa;
