import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { LegalJurisdiction } from './LegalJurisdiction.js';
import type { JurisdictionVerdict } from './JurisdictionVerdict.js';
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

export namespace JurisdictionRule {
  export type PropertyKeys =
    | 'establishedDate'
    | 'instrument'
    | 'jurisdiction'
    | 'retrievedAt'
    | 'ruleId'
    | 'ruleTitle'
    | 'summary'
    | 'topic'
    | 'verification'
    | 'verified';

  export interface Links {
    readonly legalJurisdiction: $SingleLinkAccessor<LegalJurisdiction>;
    readonly supportingVerdicts: JurisdictionVerdict.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'EstablishedDate'
     */
    readonly establishedDate: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Instrument'
     */
    readonly instrument: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Jurisdiction'
     */
    readonly jurisdiction: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RetrievedAt'
     */
    readonly retrievedAt: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RuleId'
     */
    readonly ruleId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RuleTitle'
     */
    readonly ruleTitle: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Summary'
     */
    readonly summary: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Topic'
     */
    readonly topic: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Verification'
     */
    readonly verification: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Verified'
     */
    readonly verified: $PropType['boolean'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<JurisdictionRule, JurisdictionRule.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof JurisdictionRule.Props = keyof JurisdictionRule.Props,
  > = $Osdk.Instance<JurisdictionRule, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof JurisdictionRule.Props = keyof JurisdictionRule.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface JurisdictionRule extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'JurisdictionRule';
  primaryKeyApiName: 'ruleId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: JurisdictionRule.ObjectSet;
    props: JurisdictionRule.Props;
    linksType: JurisdictionRule.Links;
    strictProps: JurisdictionRule.StrictProps;
    requiredProps: 'ruleId';
    apiName: 'JurisdictionRule';
    description: 'Statutory or bar-association rule governing legal-support admissibility.';
    displayName: 'Jurisdiction Rule';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      legalJurisdiction: $ObjectMetadata.Link<LegalJurisdiction, false>;
      supportingVerdicts: $ObjectMetadata.Link<JurisdictionVerdict, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'ruleId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'EstablishedDate'
       */
      establishedDate: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Instrument'
       */
      instrument: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Jurisdiction'
       */
      jurisdiction: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RetrievedAt'
       */
      retrievedAt: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RuleId'
       */
      ruleId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RuleTitle'
       */
      ruleTitle: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Summary'
       */
      summary: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Topic'
       */
      topic: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Verification'
       */
      verification: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Verified'
       */
      verified: $PropertyDef<'boolean', 'nullable', 'single'>;
    };
    rid: 'ri.JurisdictionRule';
    status: 'ACTIVE';
    titleProperty: 'ruleTitle';
    type: 'object';
    visibility: undefined;
  };
}

export const JurisdictionRule = {
  type: 'object',
  apiName: 'JurisdictionRule',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'ruleId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.JurisdictionRule',
  },
} satisfies JurisdictionRule & { internalDoNotUseMetadata: { rid: string } } as JurisdictionRule;
