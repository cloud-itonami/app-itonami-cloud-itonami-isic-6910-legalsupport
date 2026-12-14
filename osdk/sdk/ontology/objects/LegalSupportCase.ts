import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { LegalJurisdiction } from './LegalJurisdiction.js';
import type { RevenueGatePolicy } from './RevenueGatePolicy.js';
import type { DocumentAssemblyDraft } from './DocumentAssemblyDraft.js';
import type { LicensedLawyerHandoff } from './LicensedLawyerHandoff.js';
import type { GovernorDecisionReceipt } from './GovernorDecisionReceipt.js';
import type { AnkenShomei } from './AnkenShomei.js';
import type { RinriShohekiKensa } from './RinriShohekiKensa.js';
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
    | 'caseId'
    | 'chokaiJotai'
    | 'chokaiKokuchiAt'
    | 'credentialCardRef'
    | 'disputeArisen'
    | 'documentType'
    | 'egressPermitted'
    | 'evaluatedAt'
    | 'gaibuKenshoJotai'
    | 'jurisdiction'
    | 'knownGapsSlaMaxNichi'
    | 'revenueModelCode'
    | 'revenuePolicyId'
    | 'serviceMode'
    | 'shomeiId'
    | 'status'
    | 'yakuwari';

  export interface Links {
    readonly ankenShomeiRecords: AnkenShomei.ObjectSet;
    readonly documentAssemblyDrafts: DocumentAssemblyDraft.ObjectSet;
    readonly governorDecisionReceipts: GovernorDecisionReceipt.ObjectSet;
    readonly legalJurisdiction: $SingleLinkAccessor<LegalJurisdiction>;
    readonly licensedLawyerHandoffs: LicensedLawyerHandoff.ObjectSet;
    readonly revenueGatePolicy: $SingleLinkAccessor<RevenueGatePolicy>;
    readonly rinriShohekiKensaRecords: RinriShohekiKensa.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CaseId'
     */
    readonly caseId: $PropType['string'];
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
    readonly chokaiKokuchiAt: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CredentialCardRef'
     */
    readonly credentialCardRef: $PropType['string'] | undefined;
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
     *   display name: 'EvaluatedAt'
     */
    readonly evaluatedAt: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GaibuKenshoJotai'
     */
    readonly gaibuKenshoJotai: $PropType['string'] | undefined;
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
     *   display name: 'RevenueModelCode'
     */
    readonly revenueModelCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevenuePolicyId'
     */
    readonly revenuePolicyId: $PropType['string'] | undefined;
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
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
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
  primaryKeyApiName: 'caseId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: LegalSupportCase.ObjectSet;
    props: LegalSupportCase.Props;
    linksType: LegalSupportCase.Links;
    strictProps: LegalSupportCase.StrictProps;
    requiredProps: 'caseId';
    apiName: 'LegalSupportCase';
    description: 'Governed legal-document and procedure support case bound to a catalogued jurisdiction, permitted revenue policy, Green-Cross egress gate, credentialCardRef, matter-bound shomei, and canonical romaji yakuwari.';
    displayName: 'Legal Support Case';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      ankenShomeiRecords: $ObjectMetadata.Link<AnkenShomei, true>;
      documentAssemblyDrafts: $ObjectMetadata.Link<DocumentAssemblyDraft, true>;
      governorDecisionReceipts: $ObjectMetadata.Link<GovernorDecisionReceipt, true>;
      legalJurisdiction: $ObjectMetadata.Link<LegalJurisdiction, false>;
      licensedLawyerHandoffs: $ObjectMetadata.Link<LicensedLawyerHandoff, true>;
      revenueGatePolicy: $ObjectMetadata.Link<RevenueGatePolicy, false>;
      rinriShohekiKensaRecords: $ObjectMetadata.Link<RinriShohekiKensa, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'caseId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CaseId'
       */
      caseId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
      chokaiKokuchiAt: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CredentialCardRef'
       */
      credentialCardRef: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'EvaluatedAt'
       */
      evaluatedAt: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GaibuKenshoJotai'
       */
      gaibuKenshoJotai: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'RevenueModelCode'
       */
      revenueModelCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevenuePolicyId'
       */
      revenuePolicyId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Yakuwari'
       */
      yakuwari: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.LegalSupportCase';
    status: 'ACTIVE';
    titleProperty: 'caseId';
    type: 'object';
    visibility: undefined;
  };
}

export const LegalSupportCase = {
  type: 'object',
  apiName: 'LegalSupportCase',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'caseId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.LegalSupportCase',
  },
} satisfies LegalSupportCase & { internalDoNotUseMetadata: { rid: string } } as LegalSupportCase;
