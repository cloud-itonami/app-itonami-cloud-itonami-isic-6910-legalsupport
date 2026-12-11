import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createLicensedLawyerHandoff {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    amendmentStatus: {
      displayName: 'AmendmentStatus';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    caseId: {
      displayName: 'CaseId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    handoffId: {
      displayName: 'HandoffId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    lawyerJurisdiction: {
      displayName: 'LawyerJurisdiction';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    licenseVerified: {
      displayName: 'LicenseVerified';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    referralFeeTaken: {
      displayName: 'ReferralFeeTaken';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    userConsentRecorded: {
      displayName: 'UserConsentRecorded';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    userSelectedLawyerId: {
      displayName: 'UserSelectedLawyerId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  export interface Params {
    readonly amendmentStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly caseId?: ActionParam.PrimitiveType<'string'> | null;

    readonly handoffId?: ActionParam.PrimitiveType<'string'> | null;

    readonly lawyerJurisdiction?: ActionParam.PrimitiveType<'string'> | null;

    readonly licenseVerified?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly referralFeeTaken?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly userConsentRecorded?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly userSelectedLawyerId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: createLicensedLawyerHandoff.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createLicensedLawyerHandoff.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [amendmentStatus]
 * @param {ActionParam.PrimitiveType<"string">} [caseId]
 * @param {ActionParam.PrimitiveType<"string">} [handoffId]
 * @param {ActionParam.PrimitiveType<"string">} [lawyerJurisdiction]
 * @param {ActionParam.PrimitiveType<"boolean">} [licenseVerified]
 * @param {ActionParam.PrimitiveType<"boolean">} [referralFeeTaken]
 * @param {ActionParam.PrimitiveType<"boolean">} [userConsentRecorded]
 * @param {ActionParam.PrimitiveType<"string">} [userSelectedLawyerId]
 */
export interface createLicensedLawyerHandoff extends ActionDefinition<createLicensedLawyerHandoff.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createLicensedLawyerHandoff';
    description: '';
    displayName: 'Create Licensed Lawyer Handoff';
    modifiedEntities: {
      LicensedLawyerHandoff: {
        created: true;
        modified: false;
      };
    };
    parameters: createLicensedLawyerHandoff.ParamsDefinition;
    rid: 'ri.action.create-licensed-lawyer-handoff';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-licensed-lawyer-handoff';

    signatures: createLicensedLawyerHandoff.Signatures;
  };
  apiName: 'createLicensedLawyerHandoff';
  type: 'action';
  unsanitizedApiName: 'create-licensed-lawyer-handoff';
  osdkMetadata: typeof $osdkMetadata;
}

export const createLicensedLawyerHandoff: createLicensedLawyerHandoff = {
  apiName: 'createLicensedLawyerHandoff',
  type: 'action',
  unsanitizedApiName: 'create-licensed-lawyer-handoff',
  osdkMetadata: $osdkMetadata,
};
