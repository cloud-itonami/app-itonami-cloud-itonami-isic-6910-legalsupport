import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createJurisdictionVerdict {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    basis: {
      displayName: 'Basis';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    basisCount: {
      displayName: 'BasisCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    condition: {
      displayName: 'Condition';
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
    mode: {
      displayName: 'Mode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    modeKind: {
      displayName: 'ModeKind';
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
    verdict: {
      displayName: 'Verdict';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    verdictId: {
      displayName: 'VerdictId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  export interface Params {
    readonly basis?: ActionParam.PrimitiveType<'string'> | null;

    readonly basisCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly condition?: ActionParam.PrimitiveType<'string'> | null;

    readonly jurisdiction?: ActionParam.PrimitiveType<'string'> | null;

    readonly mode?: ActionParam.PrimitiveType<'string'> | null;

    readonly modeKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly ruleId?: ActionParam.PrimitiveType<'string'> | null;

    readonly verdict?: ActionParam.PrimitiveType<'string'> | null;

    readonly verdictId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: createJurisdictionVerdict.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createJurisdictionVerdict.Params>,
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
 * @param {ActionParam.PrimitiveType<"string">} [basis]
 * @param {ActionParam.PrimitiveType<"integer">} [basisCount]
 * @param {ActionParam.PrimitiveType<"string">} [condition]
 * @param {ActionParam.PrimitiveType<"string">} [jurisdiction]
 * @param {ActionParam.PrimitiveType<"string">} [mode]
 * @param {ActionParam.PrimitiveType<"string">} [modeKind]
 * @param {ActionParam.PrimitiveType<"string">} [ruleId]
 * @param {ActionParam.PrimitiveType<"string">} [verdict]
 * @param {ActionParam.PrimitiveType<"string">} [verdictId]
 */
export interface createJurisdictionVerdict extends ActionDefinition<createJurisdictionVerdict.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createJurisdictionVerdict';
    description: '';
    displayName: 'Create Jurisdiction Verdict';
    modifiedEntities: {
      JurisdictionVerdict: {
        created: true;
        modified: false;
      };
    };
    parameters: createJurisdictionVerdict.ParamsDefinition;
    rid: 'ri.action.create-jurisdiction-verdict';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-jurisdiction-verdict';

    signatures: createJurisdictionVerdict.Signatures;
  };
  apiName: 'createJurisdictionVerdict';
  type: 'action';
  unsanitizedApiName: 'create-jurisdiction-verdict';
  osdkMetadata: typeof $osdkMetadata;
}

export const createJurisdictionVerdict: createJurisdictionVerdict = {
  apiName: 'createJurisdictionVerdict',
  type: 'action',
  unsanitizedApiName: 'create-jurisdiction-verdict',
  osdkMetadata: $osdkMetadata,
};
