import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { JurisdictionRule } from './JurisdictionRule.js';
import type { JurisdictionVerdict } from './JurisdictionVerdict.js';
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

export namespace LegalJurisdiction {
  export type PropertyKeys =
    'catalogStatus' | 'catalogued' | 'countryAlpha3' | 'failClosedDefault' | 'jurisdictionCode' | 'notes';

  export interface Links {
    readonly jurisdictionRules: JurisdictionRule.ObjectSet;
    readonly jurisdictionVerdicts: JurisdictionVerdict.ObjectSet;
    readonly legalSupportCases: LegalSupportCase.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CatalogStatus'
     */
    readonly catalogStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Catalogued'
     */
    readonly catalogued: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CountryAlpha3'
     */
    readonly countryAlpha3: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FailClosedDefault'
     */
    readonly failClosedDefault: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'JurisdictionCode'
     */
    readonly jurisdictionCode: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Notes'
     */
    readonly notes: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<LegalJurisdiction, LegalJurisdiction.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof LegalJurisdiction.Props = keyof LegalJurisdiction.Props,
  > = $Osdk.Instance<LegalJurisdiction, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof LegalJurisdiction.Props = keyof LegalJurisdiction.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface LegalJurisdiction extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'LegalJurisdiction';
  primaryKeyApiName: 'jurisdictionCode';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: LegalJurisdiction.ObjectSet;
    props: LegalJurisdiction.Props;
    linksType: LegalJurisdiction.Links;
    strictProps: LegalJurisdiction.StrictProps;
    requiredProps: 'jurisdictionCode';
    apiName: 'LegalJurisdiction';
    description: 'Catalogued ISO-3166 alpha-3 or sub-national jurisdiction code from blueprint.edn with fail-closed default.';
    displayName: 'Legal Jurisdiction';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      jurisdictionRules: $ObjectMetadata.Link<JurisdictionRule, true>;
      jurisdictionVerdicts: $ObjectMetadata.Link<JurisdictionVerdict, true>;
      legalSupportCases: $ObjectMetadata.Link<LegalSupportCase, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'jurisdictionCode';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CatalogStatus'
       */
      catalogStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Catalogued'
       */
      catalogued: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CountryAlpha3'
       */
      countryAlpha3: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FailClosedDefault'
       */
      failClosedDefault: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'JurisdictionCode'
       */
      jurisdictionCode: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Notes'
       */
      notes: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.LegalJurisdiction';
    status: 'ACTIVE';
    titleProperty: 'jurisdictionCode';
    type: 'object';
    visibility: undefined;
  };
}

export const LegalJurisdiction = {
  type: 'object',
  apiName: 'LegalJurisdiction',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'jurisdictionCode',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.LegalJurisdiction',
  },
} satisfies LegalJurisdiction & { internalDoNotUseMetadata: { rid: string } } as LegalJurisdiction;
