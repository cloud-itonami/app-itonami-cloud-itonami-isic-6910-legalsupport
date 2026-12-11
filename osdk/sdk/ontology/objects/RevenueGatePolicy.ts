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

export namespace RevenueGatePolicy {
  export type PropertyKeys = 'permittedByDesign' | 'policyId' | 'rationale' | 'revenueModelCode';

  export interface Links {
    readonly governedCases: LegalSupportCase.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'PermittedByDesign'
     */
    readonly permittedByDesign: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PolicyId'
     */
    readonly policyId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Rationale'
     */
    readonly rationale: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevenueModelCode'
     */
    readonly revenueModelCode: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<RevenueGatePolicy, RevenueGatePolicy.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RevenueGatePolicy.Props = keyof RevenueGatePolicy.Props,
  > = $Osdk.Instance<RevenueGatePolicy, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RevenueGatePolicy.Props = keyof RevenueGatePolicy.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface RevenueGatePolicy extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'RevenueGatePolicy';
  primaryKeyApiName: 'policyId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: RevenueGatePolicy.ObjectSet;
    props: RevenueGatePolicy.Props;
    linksType: RevenueGatePolicy.Links;
    strictProps: RevenueGatePolicy.StrictProps;
    requiredProps: 'policyId';
    apiName: 'RevenueGatePolicy';
    description: 'Revenue model admissibility gate enforcing referral-fee-free operation across all jurisdictions.';
    displayName: 'Revenue Gate Policy';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      governedCases: $ObjectMetadata.Link<LegalSupportCase, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'policyId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'PermittedByDesign'
       */
      permittedByDesign: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PolicyId'
       */
      policyId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Rationale'
       */
      rationale: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevenueModelCode'
       */
      revenueModelCode: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.RevenueGatePolicy';
    status: 'ACTIVE';
    titleProperty: 'revenueModelCode';
    type: 'object';
    visibility: undefined;
  };
}

export const RevenueGatePolicy = {
  type: 'object',
  apiName: 'RevenueGatePolicy',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'policyId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.RevenueGatePolicy',
  },
} satisfies RevenueGatePolicy & { internalDoNotUseMetadata: { rid: string } } as RevenueGatePolicy;
