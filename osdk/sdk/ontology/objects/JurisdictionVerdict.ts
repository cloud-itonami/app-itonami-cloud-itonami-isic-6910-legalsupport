import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { LegalJurisdiction } from './LegalJurisdiction.js';
import type { JurisdictionRule } from './JurisdictionRule.js';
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

export namespace JurisdictionVerdict {
  export type PropertyKeys =
    'basis' | 'basisCount' | 'condition' | 'jurisdiction' | 'mode' | 'modeKind' | 'ruleId' | 'verdict' | 'verdictId';

  export interface Links {
    readonly legalJurisdiction: $SingleLinkAccessor<LegalJurisdiction>;
    readonly primaryRule: $SingleLinkAccessor<JurisdictionRule>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Basis'
     */
    readonly basis: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BasisCount'
     */
    readonly basisCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Condition'
     */
    readonly condition: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Jurisdiction'
     */
    readonly jurisdiction: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Mode'
     */
    readonly mode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ModeKind'
     */
    readonly modeKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RuleId'
     */
    readonly ruleId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Verdict'
     */
    readonly verdict: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VerdictId'
     */
    readonly verdictId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<JurisdictionVerdict, JurisdictionVerdict.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof JurisdictionVerdict.Props = keyof JurisdictionVerdict.Props,
  > = $Osdk.Instance<JurisdictionVerdict, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof JurisdictionVerdict.Props = keyof JurisdictionVerdict.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface JurisdictionVerdict extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'JurisdictionVerdict';
  primaryKeyApiName: 'verdictId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: JurisdictionVerdict.ObjectSet;
    props: JurisdictionVerdict.Props;
    linksType: JurisdictionVerdict.Links;
    strictProps: JurisdictionVerdict.StrictProps;
    requiredProps: 'verdictId';
    apiName: 'JurisdictionVerdict';
    description: 'Jurisdiction-gated admissibility verdict (admissible | conditional | prohibited | unsettled).';
    displayName: 'Jurisdiction Verdict';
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
      primaryRule: $ObjectMetadata.Link<JurisdictionRule, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'verdictId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Basis'
       */
      basis: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BasisCount'
       */
      basisCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Condition'
       */
      condition: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Jurisdiction'
       */
      jurisdiction: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Mode'
       */
      mode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ModeKind'
       */
      modeKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RuleId'
       */
      ruleId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Verdict'
       */
      verdict: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerdictId'
       */
      verdictId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.JurisdictionVerdict';
    status: 'ACTIVE';
    titleProperty: 'mode';
    type: 'object';
    visibility: undefined;
  };
}

export const JurisdictionVerdict = {
  type: 'object',
  apiName: 'JurisdictionVerdict',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'verdictId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.JurisdictionVerdict',
  },
} satisfies JurisdictionVerdict & { internalDoNotUseMetadata: { rid: string } } as JurisdictionVerdict;
