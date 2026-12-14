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

export namespace LicensedLawyerHandoff {
  export type PropertyKeys =
    | 'amendmentStatus'
    | 'caseId'
    | 'chokaiJotai'
    | 'chokaiKokuchiAt'
    | 'evaluatedAt'
    | 'gaibuKenshoJotai'
    | 'handoffId'
    | 'honninSentakuShoko'
    | 'kohoSuisenNashi'
    | 'lawyerJurisdiction'
    | 'licenseVerified'
    | 'mukakoSoshin'
    | 'o9JimushoNaiGentei'
    | 'referralFeeTaken'
    | 'userConsentRecorded'
    | 'userSelectedLawyerId';

  export interface Links {
    readonly legalSupportCase: $SingleLinkAccessor<LegalSupportCase>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AmendmentStatus'
     */
    readonly amendmentStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CaseId'
     */
    readonly caseId: $PropType['string'] | undefined;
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
     *   display name: 'HandoffId'
     */
    readonly handoffId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'HonninSentakuShoko'
     */
    readonly honninSentakuShoko: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KohoSuisenNashi'
     */
    readonly kohoSuisenNashi: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LawyerJurisdiction'
     */
    readonly lawyerJurisdiction: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LicenseVerified'
     */
    readonly licenseVerified: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MukakoSoshin'
     */
    readonly mukakoSoshin: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'O9JimushoNaiGentei'
     */
    readonly o9JimushoNaiGentei: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReferralFeeTaken'
     */
    readonly referralFeeTaken: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UserConsentRecorded'
     */
    readonly userConsentRecorded: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UserSelectedLawyerId'
     */
    readonly userSelectedLawyerId: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<LicensedLawyerHandoff, LicensedLawyerHandoff.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof LicensedLawyerHandoff.Props = keyof LicensedLawyerHandoff.Props,
  > = $Osdk.Instance<LicensedLawyerHandoff, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof LicensedLawyerHandoff.Props = keyof LicensedLawyerHandoff.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface LicensedLawyerHandoff extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'LicensedLawyerHandoff';
  primaryKeyApiName: 'handoffId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: LicensedLawyerHandoff.ObjectSet;
    props: LicensedLawyerHandoff.Props;
    linksType: LicensedLawyerHandoff.Links;
    strictProps: LicensedLawyerHandoff.StrictProps;
    requiredProps: 'handoffId';
    apiName: 'LicensedLawyerHandoff';
    description: 'User-initiated handoff to a user-selected licensed lawyer with B10-6910-001 D9 fail-closed guards, explicit per-operation consent, zero referral fee, and S42.9.27 revocation check.';
    displayName: 'Licensed Lawyer Handoff';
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
    primaryKeyApiName: 'handoffId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AmendmentStatus'
       */
      amendmentStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CaseId'
       */
      caseId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'HandoffId'
       */
      handoffId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HonninSentakuShoko'
       */
      honninSentakuShoko: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KohoSuisenNashi'
       */
      kohoSuisenNashi: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LawyerJurisdiction'
       */
      lawyerJurisdiction: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LicenseVerified'
       */
      licenseVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MukakoSoshin'
       */
      mukakoSoshin: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'O9JimushoNaiGentei'
       */
      o9JimushoNaiGentei: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReferralFeeTaken'
       */
      referralFeeTaken: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UserConsentRecorded'
       */
      userConsentRecorded: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UserSelectedLawyerId'
       */
      userSelectedLawyerId: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.LicensedLawyerHandoff';
    status: 'ACTIVE';
    titleProperty: 'handoffId';
    type: 'object';
    visibility: undefined;
  };
}

export const LicensedLawyerHandoff = {
  type: 'object',
  apiName: 'LicensedLawyerHandoff',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'handoffId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.LicensedLawyerHandoff',
  },
} satisfies LicensedLawyerHandoff & { internalDoNotUseMetadata: { rid: string } } as LicensedLawyerHandoff;
