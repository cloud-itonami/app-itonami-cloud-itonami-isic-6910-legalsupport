import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordGovernorDecisionReceipt {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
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
    citations: {
      displayName: 'Citations';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    decision: {
      displayName: 'Decision';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    receiptId: {
      displayName: 'ReceiptId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  export interface Params {
    readonly actorKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly caseId?: ActionParam.PrimitiveType<'string'> | null;

    readonly citations?: ActionParam.PrimitiveType<'string'> | null;

    readonly decision?: ActionParam.PrimitiveType<'string'> | null;

    readonly egressPermitted?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly receiptId?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordGovernorDecisionReceipt.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordGovernorDecisionReceipt.Params>,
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
 * @param {ActionParam.PrimitiveType<"string">} [actorKind]
 * @param {ActionParam.PrimitiveType<"string">} [caseId]
 * @param {ActionParam.PrimitiveType<"string">} [citations]
 * @param {ActionParam.PrimitiveType<"string">} [decision]
 * @param {ActionParam.PrimitiveType<"boolean">} [egressPermitted]
 * @param {ActionParam.PrimitiveType<"string">} [receiptId]
 * @param {ActionParam.PrimitiveType<"string">} [recordedAt]
 */
export interface recordGovernorDecisionReceipt extends ActionDefinition<recordGovernorDecisionReceipt.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordGovernorDecisionReceipt';
    description: '';
    displayName: 'Record Governor Decision Receipt';
    modifiedEntities: {
      GovernorDecisionReceipt: {
        created: true;
        modified: false;
      };
    };
    parameters: recordGovernorDecisionReceipt.ParamsDefinition;
    rid: 'ri.action.record-governor-decision-receipt';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-governor-decision-receipt';

    signatures: recordGovernorDecisionReceipt.Signatures;
  };
  apiName: 'recordGovernorDecisionReceipt';
  type: 'action';
  unsanitizedApiName: 'record-governor-decision-receipt';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordGovernorDecisionReceipt: recordGovernorDecisionReceipt = {
  apiName: 'recordGovernorDecisionReceipt',
  type: 'action',
  unsanitizedApiName: 'record-governor-decision-receipt',
  osdkMetadata: $osdkMetadata,
};
