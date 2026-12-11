import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createRevenueGatePolicy {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    permittedByDesign: {
      displayName: 'PermittedByDesign';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    policyId: {
      displayName: 'PolicyId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    rationale: {
      displayName: 'Rationale';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    revenueModelCode: {
      displayName: 'RevenueModelCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  export interface Params {
    readonly permittedByDesign?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly policyId?: ActionParam.PrimitiveType<'string'> | null;

    readonly rationale?: ActionParam.PrimitiveType<'string'> | null;

    readonly revenueModelCode?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: createRevenueGatePolicy.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createRevenueGatePolicy.Params>,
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
 * @param {ActionParam.PrimitiveType<"boolean">} [permittedByDesign]
 * @param {ActionParam.PrimitiveType<"string">} [policyId]
 * @param {ActionParam.PrimitiveType<"string">} [rationale]
 * @param {ActionParam.PrimitiveType<"string">} [revenueModelCode]
 */
export interface createRevenueGatePolicy extends ActionDefinition<createRevenueGatePolicy.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createRevenueGatePolicy';
    description: '';
    displayName: 'Create Revenue Gate Policy';
    modifiedEntities: {
      RevenueGatePolicy: {
        created: true;
        modified: false;
      };
    };
    parameters: createRevenueGatePolicy.ParamsDefinition;
    rid: 'ri.action.create-revenue-gate-policy';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-revenue-gate-policy';

    signatures: createRevenueGatePolicy.Signatures;
  };
  apiName: 'createRevenueGatePolicy';
  type: 'action';
  unsanitizedApiName: 'create-revenue-gate-policy';
  osdkMetadata: typeof $osdkMetadata;
}

export const createRevenueGatePolicy: createRevenueGatePolicy = {
  apiName: 'createRevenueGatePolicy',
  type: 'action',
  unsanitizedApiName: 'create-revenue-gate-policy',
  osdkMetadata: $osdkMetadata,
};
