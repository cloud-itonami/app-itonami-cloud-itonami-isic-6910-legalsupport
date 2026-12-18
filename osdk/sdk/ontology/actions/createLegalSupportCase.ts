import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createLegalSupportCase {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    caseStatus: {
      displayName: 'CaseStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    caseTitle: {
      displayName: 'CaseTitle';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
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
      type: 'timestamp';
    };
    closedAt: {
      displayName: 'ClosedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
      nullable: false;
      type: 'string';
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
    evaluatedAt: {
      displayName: 'EvaluatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    gaibuKenshoJotai: {
      displayName: 'GaibuKenshoJotai';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    jurisdiction: {
      displayName: 'Jurisdiction';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    knownGapsSlaMaxNichi: {
      displayName: 'KnownGapsSlaMaxNichi';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    openedAt: {
      displayName: 'OpenedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    revenueModelCode: {
      displayName: 'RevenueModelCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    serviceMode: {
      displayName: 'ServiceMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    shomeiId: {
      displayName: 'ShomeiId';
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
    urgencyLevel: {
      displayName: 'UrgencyLevel';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    yakuwari: {
      displayName: 'Yakuwari';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Open a new legal-document or procedure-support case through the advisor intake pipeline.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly caseStatus: ActionParam.PrimitiveType<'string'>;

    readonly caseTitle: ActionParam.PrimitiveType<'string'>;

    readonly chokaiJotai?: ActionParam.PrimitiveType<'string'> | null;

    readonly chokaiKokuchiAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly closedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly disputeArisen?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly documentType: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly evaluatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly gaibuKenshoJotai?: ActionParam.PrimitiveType<'string'> | null;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly jurisdiction: ActionParam.PrimitiveType<'string'>;

    readonly knownGapsSlaMaxNichi?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly openedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly revenueModelCode: ActionParam.PrimitiveType<'string'>;

    readonly serviceMode: ActionParam.PrimitiveType<'string'>;

    readonly shomeiId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly urgencyLevel?: ActionParam.PrimitiveType<'integer'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly yakuwari?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Open a new legal-document or procedure-support case through the advisor intake pipeline.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createLegalSupportCase.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createLegalSupportCase.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Open a new legal-document or procedure-support case through the advisor intake pipeline.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} caseStatus
 * @param {ActionParam.PrimitiveType<"string">} caseTitle
 * @param {ActionParam.PrimitiveType<"string">} [chokaiJotai]
 * @param {ActionParam.PrimitiveType<"timestamp">} [chokaiKokuchiAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} [closedAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} [disputeArisen]
 * @param {ActionParam.PrimitiveType<"string">} documentType
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"timestamp">} [evaluatedAt]
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} [gaibuKenshoJotai]
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} jurisdiction
 * @param {ActionParam.PrimitiveType<"integer">} [knownGapsSlaMaxNichi]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"timestamp">} [openedAt]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} revenueModelCode
 * @param {ActionParam.PrimitiveType<"string">} serviceMode
 * @param {ActionParam.PrimitiveType<"string">} [shomeiId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"integer">} [urgencyLevel]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} [yakuwari]
 */
export interface createLegalSupportCase extends ActionDefinition<createLegalSupportCase.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createLegalSupportCase';
    description: 'Open a new legal-document or procedure-support case through the advisor intake pipeline.';
    displayName: 'Create Legal Support Case';
    modifiedEntities: {
      LegalSupportCase: {
        created: true;
        modified: false;
      };
    };
    parameters: createLegalSupportCase.ParamsDefinition;
    rid: 'ri.action.create-legal-support-case';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-legal-support-case';

    signatures: createLegalSupportCase.Signatures;
  };
  apiName: 'createLegalSupportCase';
  type: 'action';
  unsanitizedApiName: 'create-legal-support-case';
  osdkMetadata: typeof $osdkMetadata;
}

export const createLegalSupportCase: createLegalSupportCase = {
  apiName: 'createLegalSupportCase',
  type: 'action',
  unsanitizedApiName: 'create-legal-support-case',
  osdkMetadata: $osdkMetadata,
};
