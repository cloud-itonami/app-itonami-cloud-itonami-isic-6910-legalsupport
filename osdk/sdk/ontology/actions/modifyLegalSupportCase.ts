import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { LegalSupportCase } from '../objects/LegalSupportCase.js';

export namespace modifyLegalSupportCase {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    chokaiJotai: {
      displayName: 'ChokaiJotai';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    chokaiKokuchiAt: {
      displayName: 'ChokaiKokuchiAt';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    credentialCardRef: {
      displayName: 'CredentialCardRef';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    disputeArisen: {
      displayName: 'DisputeArisen';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    documentType: {
      displayName: 'DocumentType';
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
    evaluatedAt: {
      displayName: 'EvaluatedAt';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    gaibuKenshoJotai: {
      displayName: 'GaibuKenshoJotai';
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
    knownGapsSlaMaxNichi: {
      displayName: 'KnownGapsSlaMaxNichi';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<LegalSupportCase>;
    };
    revenueModelCode: {
      displayName: 'RevenueModelCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    revenuePolicyId: {
      displayName: 'RevenuePolicyId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    serviceMode: {
      displayName: 'ServiceMode';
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
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    yakuwari: {
      displayName: 'Yakuwari';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  export interface Params {
    readonly chokaiJotai?: ActionParam.PrimitiveType<'string'> | null;

    readonly chokaiKokuchiAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly credentialCardRef?: ActionParam.PrimitiveType<'string'> | null;

    readonly disputeArisen?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly documentType?: ActionParam.PrimitiveType<'string'> | null;

    readonly egressPermitted?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly evaluatedAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly gaibuKenshoJotai?: ActionParam.PrimitiveType<'string'> | null;

    readonly jurisdiction?: ActionParam.PrimitiveType<'string'> | null;

    readonly knownGapsSlaMaxNichi?: ActionParam.PrimitiveType<'integer'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<LegalSupportCase>;

    readonly revenueModelCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly revenuePolicyId?: ActionParam.PrimitiveType<'string'> | null;

    readonly serviceMode?: ActionParam.PrimitiveType<'string'> | null;

    readonly shomeiId?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly yakuwari?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: modifyLegalSupportCase.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<modifyLegalSupportCase.Params>,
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
 * @param {ActionParam.PrimitiveType<"string">} [chokaiJotai]
 * @param {ActionParam.PrimitiveType<"string">} [chokaiKokuchiAt]
 * @param {ActionParam.PrimitiveType<"string">} [credentialCardRef]
 * @param {ActionParam.PrimitiveType<"boolean">} [disputeArisen]
 * @param {ActionParam.PrimitiveType<"string">} [documentType]
 * @param {ActionParam.PrimitiveType<"boolean">} [egressPermitted]
 * @param {ActionParam.PrimitiveType<"string">} [evaluatedAt]
 * @param {ActionParam.PrimitiveType<"string">} [gaibuKenshoJotai]
 * @param {ActionParam.PrimitiveType<"string">} [jurisdiction]
 * @param {ActionParam.PrimitiveType<"integer">} [knownGapsSlaMaxNichi]
 * @param {ActionParam.ObjectType<LegalSupportCase>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [revenueModelCode]
 * @param {ActionParam.PrimitiveType<"string">} [revenuePolicyId]
 * @param {ActionParam.PrimitiveType<"string">} [serviceMode]
 * @param {ActionParam.PrimitiveType<"string">} [shomeiId]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"string">} [yakuwari]
 */
export interface modifyLegalSupportCase extends ActionDefinition<modifyLegalSupportCase.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'modifyLegalSupportCase';
    description: '';
    displayName: 'Modify Legal Support Case';
    modifiedEntities: {
      LegalSupportCase: {
        created: false;
        modified: true;
      };
    };
    parameters: modifyLegalSupportCase.ParamsDefinition;
    rid: 'ri.action.modify-legal-support-case';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'modify-legal-support-case';

    signatures: modifyLegalSupportCase.Signatures;
  };
  apiName: 'modifyLegalSupportCase';
  type: 'action';
  unsanitizedApiName: 'modify-legal-support-case';
  osdkMetadata: typeof $osdkMetadata;
}

export const modifyLegalSupportCase: modifyLegalSupportCase = {
  apiName: 'modifyLegalSupportCase',
  type: 'action',
  unsanitizedApiName: 'modify-legal-support-case',
  osdkMetadata: $osdkMetadata,
};
