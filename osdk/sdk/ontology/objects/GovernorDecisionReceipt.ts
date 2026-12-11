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

export namespace GovernorDecisionReceipt {
  export type PropertyKeys =
    'actorKind' | 'caseId' | 'citations' | 'decision' | 'egressPermitted' | 'receiptId' | 'recordedAt';

  export interface Links {
    readonly legalSupportCase: $SingleLinkAccessor<LegalSupportCase>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ActorKind'
     */
    readonly actorKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CaseId'
     */
    readonly caseId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Citations'
     */
    readonly citations: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Decision'
     */
    readonly decision: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReceiptId'
     */
    readonly receiptId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<GovernorDecisionReceipt, GovernorDecisionReceipt.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof GovernorDecisionReceipt.Props = keyof GovernorDecisionReceipt.Props,
  > = $Osdk.Instance<GovernorDecisionReceipt, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof GovernorDecisionReceipt.Props = keyof GovernorDecisionReceipt.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface GovernorDecisionReceipt extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'GovernorDecisionReceipt';
  primaryKeyApiName: 'receiptId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: GovernorDecisionReceipt.ObjectSet;
    props: GovernorDecisionReceipt.Props;
    linksType: GovernorDecisionReceipt.Links;
    strictProps: GovernorDecisionReceipt.StrictProps;
    requiredProps: 'receiptId';
    apiName: 'GovernorDecisionReceipt';
    description: 'Audit receipt recording LegalSupportAdvisor or LegalSupportGovernor gating decisions and citations.';
    displayName: 'Governor Decision Receipt';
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
    primaryKeyApiName: 'receiptId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ActorKind'
       */
      actorKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CaseId'
       */
      caseId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Citations'
       */
      citations: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Decision'
       */
      decision: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReceiptId'
       */
      receiptId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.GovernorDecisionReceipt';
    status: 'ACTIVE';
    titleProperty: 'decision';
    type: 'object';
    visibility: undefined;
  };
}

export const GovernorDecisionReceipt = {
  type: 'object',
  apiName: 'GovernorDecisionReceipt',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'receiptId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.GovernorDecisionReceipt',
  },
} satisfies GovernorDecisionReceipt & { internalDoNotUseMetadata: { rid: string } } as GovernorDecisionReceipt;
