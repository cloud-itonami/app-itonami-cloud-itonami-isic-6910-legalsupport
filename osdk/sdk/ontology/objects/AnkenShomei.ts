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

export namespace AnkenShomei {
  export type PropertyKeys =
    'attestedAt' | 'caseId' | 'expiresAt' | 'jurisdiction' | 'mode' | 'shomeiId' | 'shomeiKind' | 'status';

  export interface Links {
    readonly legalSupportCase: $SingleLinkAccessor<LegalSupportCase>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AttestedAt'
     */
    readonly attestedAt: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CaseId'
     */
    readonly caseId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExpiresAt'
     */
    readonly expiresAt: $PropType['string'] | undefined;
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
     *   display name: 'ShomeiId'
     */
    readonly shomeiId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ShomeiKind'
     */
    readonly shomeiKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<AnkenShomei, AnkenShomei.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof AnkenShomei.Props = keyof AnkenShomei.Props,
  > = $Osdk.Instance<AnkenShomei, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof AnkenShomei.Props = keyof AnkenShomei.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface AnkenShomei extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'AnkenShomei';
  primaryKeyApiName: 'shomeiId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: AnkenShomei.ObjectSet;
    props: AnkenShomei.Props;
    linksType: AnkenShomei.Links;
    strictProps: AnkenShomei.StrictProps;
    requiredProps: 'shomeiId';
    apiName: 'AnkenShomei';
    description: 'Matter-bound and expiry-bound conditional attestation ({caseId, shomeiKind, mode, attestedAt, expiresAt}) preventing cross-matter replay (B10-6910-N01).';
    displayName: 'Anken Shomei';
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
    primaryKeyApiName: 'shomeiId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AttestedAt'
       */
      attestedAt: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CaseId'
       */
      caseId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExpiresAt'
       */
      expiresAt: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'ShomeiId'
       */
      shomeiId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShomeiKind'
       */
      shomeiKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.AnkenShomei';
    status: 'ACTIVE';
    titleProperty: 'shomeiId';
    type: 'object';
    visibility: undefined;
  };
}

export const AnkenShomei = {
  type: 'object',
  apiName: 'AnkenShomei',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'shomeiId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.AnkenShomei',
  },
} satisfies AnkenShomei & { internalDoNotUseMetadata: { rid: string } } as AnkenShomei;
