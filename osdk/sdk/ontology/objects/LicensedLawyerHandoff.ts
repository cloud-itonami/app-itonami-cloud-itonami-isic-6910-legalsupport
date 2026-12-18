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
    | 'acknowledged'
    | 'canonicalTargetId'
    | 'caseId'
    | 'chokaiJotai'
    | 'chokaiKokuchiAt'
    | 'createdAt'
    | 'egressPermitted'
    | 'entityId'
    | 'evaluatedAt'
    | 'executionMode'
    | 'gaibuKenshoJotai'
    | 'governanceStatus'
    | 'handoffReason'
    | 'handoffTimestamp'
    | 'honninSentakuShoko'
    | 'kohoSuisenNashi'
    | 'lawyerLicenseId'
    | 'licenseVerified'
    | 'mukakoSoshin'
    | 'o9JimushoNaiGentei'
    | 'ontologyVerificationState'
    | 'referralFeeCharged'
    | 'repositoryAnchorId'
    | 'targetJurisdiction'
    | 'updatedAt'
    | 'userConsentRecorded'
    | 'validationDigest';

  export interface Links {
    readonly originatingCase: $SingleLinkAccessor<LegalSupportCase>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Acknowledged'
     */
    readonly acknowledged: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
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
    readonly chokaiKokuchiAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EntityId'
     */
    readonly entityId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'EvaluatedAt'
     */
    readonly evaluatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GaibuKenshoJotai'
     */
    readonly gaibuKenshoJotai: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HandoffReason'
     */
    readonly handoffReason: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HandoffTimestamp'
     */
    readonly handoffTimestamp: $PropType['timestamp'] | undefined;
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
     *   display name: 'LawyerLicenseId'
     */
    readonly lawyerLicenseId: $PropType['string'] | undefined;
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
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReferralFeeCharged'
     */
    readonly referralFeeCharged: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetJurisdiction'
     */
    readonly targetJurisdiction: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UserConsentRecorded'
     */
    readonly userConsentRecorded: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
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
  primaryKeyApiName: 'entityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: LicensedLawyerHandoff.ObjectSet;
    props: LicensedLawyerHandoff.Props;
    linksType: LicensedLawyerHandoff.Links;
    strictProps: LicensedLawyerHandoff.StrictProps;
    requiredProps: 'entityId';
    apiName: 'LicensedLawyerHandoff';
    description: 'Record of a referral from the platform to a licensed lawyer for cases requiring professional legal practice.';
    displayName: 'Licensed Lawyer Handoff';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      originatingCase: $ObjectMetadata.Link<LegalSupportCase, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'entityId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Acknowledged'
       */
      acknowledged: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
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
      chokaiKokuchiAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EntityId'
       */
      entityId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EvaluatedAt'
       */
      evaluatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GaibuKenshoJotai'
       */
      gaibuKenshoJotai: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HandoffReason'
       */
      handoffReason: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HandoffTimestamp'
       */
      handoffTimestamp: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
       *   display name: 'LawyerLicenseId'
       */
      lawyerLicenseId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReferralFeeCharged'
       */
      referralFeeCharged: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetJurisdiction'
       */
      targetJurisdiction: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UserConsentRecorded'
       */
      userConsentRecorded: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.LicensedLawyerHandoff';
    status: 'ACTIVE';
    titleProperty: 'entityId';
    type: 'object';
    visibility: undefined;
  };
}

export const LicensedLawyerHandoff = {
  type: 'object',
  apiName: 'LicensedLawyerHandoff',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.LicensedLawyerHandoff',
  },
} satisfies LicensedLawyerHandoff & { internalDoNotUseMetadata: { rid: string } } as LicensedLawyerHandoff;
