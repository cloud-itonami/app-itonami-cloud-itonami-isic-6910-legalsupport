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
    | 'caseId'
    | 'disputeArisen'
    | 'dokusenKoi'
    | 'eachOperationDoi'
    | 'jimushoId'
    | 'kakuriTaisho'
    | 'kenmuYakuwari'
    | 'kensaId'
    | 'recordedAt'
    | 'serviceMode'
    | 'taishoJimushoId'
    | 'taishoYakuwari'
    | 'yakuwari';

  export interface Links {
    readonly legalSupportCase: $SingleLinkAccessor<LegalSupportCase>;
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
     *   display name: 'CaseId'
     */
    readonly caseId: $PropType['string'] | undefined;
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
     *   display name: 'KensaId'
     */
    readonly kensaId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['string'] | undefined;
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
  primaryKeyApiName: 'kensaId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: RinriShohekiKensa.ObjectSet;
    props: RinriShohekiKensa.Props;
    linksType: RinriShohekiKensa.Links;
    strictProps: RinriShohekiKensa.StrictProps;
    requiredProps: 'kensaId';
    apiName: 'RinriShohekiKensa';
    description: 'Multi-role ethical wall and exclusive-practice boundary verification across the 6 canonical Japanese romaji roles.';
    displayName: 'Rinri Shoheki Kensa';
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
    primaryKeyApiName: 'kensaId';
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
       *   display name: 'CaseId'
       */
      caseId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'KensaId'
       */
      kensaId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'Yakuwari'
       */
      yakuwari: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.RinriShohekiKensa';
    status: 'ACTIVE';
    titleProperty: 'yakuwari';
    type: 'object';
    visibility: undefined;
  };
}

export const RinriShohekiKensa = {
  type: 'object',
  apiName: 'RinriShohekiKensa',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'kensaId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.RinriShohekiKensa',
  },
} satisfies RinriShohekiKensa & { internalDoNotUseMetadata: { rid: string } } as RinriShohekiKensa;
