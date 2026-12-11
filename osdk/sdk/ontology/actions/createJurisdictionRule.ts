import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createJurisdictionRule {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    establishedDate: {
      displayName: 'EstablishedDate';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    instrument: {
      displayName: 'Instrument';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    jurisdiction: {
      displayName: 'Jurisdiction';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    retrievedAt: {
      displayName: 'RetrievedAt';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    ruleId: {
      displayName: 'RuleId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    ruleTitle: {
      displayName: 'RuleTitle';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    summary: {
      displayName: 'Summary';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    topic: {
      displayName: 'Topic';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    verification: {
      displayName: 'Verification';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    verified: {
      displayName: 'Verified';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
  };

  export interface Params {
    readonly establishedDate?: ActionParam.PrimitiveType<'string'> | null;

    readonly instrument?: ActionParam.PrimitiveType<'string'> | null;

    readonly jurisdiction?: ActionParam.PrimitiveType<'string'> | null;

    readonly retrievedAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly ruleId?: ActionParam.PrimitiveType<'string'> | null;

    readonly ruleTitle?: ActionParam.PrimitiveType<'string'> | null;

    readonly summary?: ActionParam.PrimitiveType<'string'> | null;

    readonly topic?: ActionParam.PrimitiveType<'string'> | null;

    readonly verification?: ActionParam.PrimitiveType<'string'> | null;

    readonly verified?: ActionParam.PrimitiveType<'boolean'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: createJurisdictionRule.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createJurisdictionRule.Params>,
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
 * @param {ActionParam.PrimitiveType<"string">} [establishedDate]
 * @param {ActionParam.PrimitiveType<"string">} [instrument]
 * @param {ActionParam.PrimitiveType<"string">} [jurisdiction]
 * @param {ActionParam.PrimitiveType<"string">} [retrievedAt]
 * @param {ActionParam.PrimitiveType<"string">} [ruleId]
 * @param {ActionParam.PrimitiveType<"string">} [ruleTitle]
 * @param {ActionParam.PrimitiveType<"string">} [summary]
 * @param {ActionParam.PrimitiveType<"string">} [topic]
 * @param {ActionParam.PrimitiveType<"string">} [verification]
 * @param {ActionParam.PrimitiveType<"boolean">} [verified]
 */
export interface createJurisdictionRule extends ActionDefinition<createJurisdictionRule.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createJurisdictionRule';
    description: '';
    displayName: 'Create Jurisdiction Rule';
    modifiedEntities: {
      JurisdictionRule: {
        created: true;
        modified: false;
      };
    };
    parameters: createJurisdictionRule.ParamsDefinition;
    rid: 'ri.action.create-jurisdiction-rule';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-jurisdiction-rule';

    signatures: createJurisdictionRule.Signatures;
  };
  apiName: 'createJurisdictionRule';
  type: 'action';
  unsanitizedApiName: 'create-jurisdiction-rule';
  osdkMetadata: typeof $osdkMetadata;
}

export const createJurisdictionRule: createJurisdictionRule = {
  apiName: 'createJurisdictionRule',
  type: 'action',
  unsanitizedApiName: 'create-jurisdiction-rule',
  osdkMetadata: $osdkMetadata,
};
