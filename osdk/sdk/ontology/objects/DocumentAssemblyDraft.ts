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

export namespace DocumentAssemblyDraft {
  export type PropertyKeys =
    'assembledBy' | 'caseId' | 'draftId' | 'effectMode' | 'readyForLawyerReview' | 'templateCode';

  export interface Links {
    readonly legalSupportCase: $SingleLinkAccessor<LegalSupportCase>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AssembledBy'
     */
    readonly assembledBy: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CaseId'
     */
    readonly caseId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DraftId'
     */
    readonly draftId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'EffectMode'
     */
    readonly effectMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReadyForLawyerReview'
     */
    readonly readyForLawyerReview: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TemplateCode'
     */
    readonly templateCode: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<DocumentAssemblyDraft, DocumentAssemblyDraft.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DocumentAssemblyDraft.Props = keyof DocumentAssemblyDraft.Props,
  > = $Osdk.Instance<DocumentAssemblyDraft, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DocumentAssemblyDraft.Props = keyof DocumentAssemblyDraft.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface DocumentAssemblyDraft extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'DocumentAssemblyDraft';
  primaryKeyApiName: 'draftId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: DocumentAssemblyDraft.ObjectSet;
    props: DocumentAssemblyDraft.Props;
    linksType: DocumentAssemblyDraft.Links;
    strictProps: DocumentAssemblyDraft.StrictProps;
    requiredProps: 'draftId';
    apiName: 'DocumentAssemblyDraft';
    description: 'Assembled legal document draft proposed for licensed lawyer review; never files, submits, or actuates.';
    displayName: 'Document Assembly Draft';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      legalSupportCase: $ObjectMetadata.Link<LegalSupportCase, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'draftId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AssembledBy'
       */
      assembledBy: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CaseId'
       */
      caseId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DraftId'
       */
      draftId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EffectMode'
       */
      effectMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReadyForLawyerReview'
       */
      readyForLawyerReview: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TemplateCode'
       */
      templateCode: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.DocumentAssemblyDraft';
    status: 'ACTIVE';
    titleProperty: 'templateCode';
    type: 'object';
    visibility: undefined;
  };
}

export const DocumentAssemblyDraft = {
  type: 'object',
  apiName: 'DocumentAssemblyDraft',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'draftId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.DocumentAssemblyDraft',
  },
} satisfies DocumentAssemblyDraft & { internalDoNotUseMetadata: { rid: string } } as DocumentAssemblyDraft;
