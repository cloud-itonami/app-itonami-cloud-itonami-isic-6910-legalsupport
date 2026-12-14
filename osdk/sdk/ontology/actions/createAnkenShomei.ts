import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createAnkenShomei {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    attestedAt: {
      displayName: 'AttestedAt';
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
    expiresAt: {
      displayName: 'ExpiresAt';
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
    shomeiId: {
      displayName: 'ShomeiId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    shomeiKind: {
      displayName: 'ShomeiKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  export interface Params {
    readonly attestedAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly caseId?: ActionParam.PrimitiveType<'string'> | null;

    readonly expiresAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly jurisdiction?: ActionParam.PrimitiveType<'string'> | null;

    readonly mode?: ActionParam.PrimitiveType<'string'> | null;

    readonly shomeiId?: ActionParam.PrimitiveType<'string'> | null;

    readonly shomeiKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: createAnkenShomei.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createAnkenShomei.Params>,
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
 * @param {ActionParam.PrimitiveType<"string">} [attestedAt]
 * @param {ActionParam.PrimitiveType<"string">} [caseId]
 * @param {ActionParam.PrimitiveType<"string">} [expiresAt]
 * @param {ActionParam.PrimitiveType<"string">} [jurisdiction]
 * @param {ActionParam.PrimitiveType<"string">} [mode]
 * @param {ActionParam.PrimitiveType<"string">} [shomeiId]
 * @param {ActionParam.PrimitiveType<"string">} [shomeiKind]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 */
export interface createAnkenShomei extends ActionDefinition<createAnkenShomei.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createAnkenShomei';
    description: '';
    displayName: 'Create Anken Shomei';
    modifiedEntities: {
      AnkenShomei: {
        created: true;
        modified: false;
      };
    };
    parameters: createAnkenShomei.ParamsDefinition;
    rid: 'ri.action.create-anken-shomei';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-anken-shomei';

    signatures: createAnkenShomei.Signatures;
  };
  apiName: 'createAnkenShomei';
  type: 'action';
  unsanitizedApiName: 'create-anken-shomei';
  osdkMetadata: typeof $osdkMetadata;
}

export const createAnkenShomei: createAnkenShomei = {
  apiName: 'createAnkenShomei',
  type: 'action',
  unsanitizedApiName: 'create-anken-shomei',
  osdkMetadata: $osdkMetadata,
};
