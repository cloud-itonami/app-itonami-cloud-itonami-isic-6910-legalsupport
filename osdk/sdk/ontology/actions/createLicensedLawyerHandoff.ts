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
    acknowledged: {
      displayName: 'Acknowledged';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    handoffReason: {
      displayName: 'HandoffReason';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    handoffTimestamp: {
      displayName: 'HandoffTimestamp';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    lawyerLicenseId: {
      displayName: 'LawyerLicenseId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    referralFeeCharged: {
      displayName: 'ReferralFeeCharged';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Initiate a referral to a licensed lawyer for a case requiring professional practice.
   */
  export interface Params {
    readonly acknowledged?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly handoffReason?: ActionParam.PrimitiveType<'string'> | null;

    readonly handoffTimestamp: ActionParam.PrimitiveType<'timestamp'>;

    readonly lawyerLicenseId: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly referralFeeCharged: ActionParam.PrimitiveType<'boolean'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Initiate a referral to a licensed lawyer for a case requiring professional practice.
     */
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
 * Initiate a referral to a licensed lawyer for a case requiring professional practice.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [acknowledged]
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [handoffReason]
 * @param {ActionParam.PrimitiveType<"timestamp">} handoffTimestamp
 * @param {ActionParam.PrimitiveType<"string">} lawyerLicenseId
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"boolean">} referralFeeCharged
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface createLicensedLawyerHandoff extends ActionDefinition<createLicensedLawyerHandoff.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createLicensedLawyerHandoff';
    description: 'Initiate a referral to a licensed lawyer for a case requiring professional practice.';
    displayName: 'Create Lawyer Handoff';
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
