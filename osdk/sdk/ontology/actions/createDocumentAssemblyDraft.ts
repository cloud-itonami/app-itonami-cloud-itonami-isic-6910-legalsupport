import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createDocumentAssemblyDraft {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    assemblyTimestamp: {
      displayName: 'AssemblyTimestamp';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    completenessScore: {
      displayName: 'CompletenessScore';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    draftVersion: {
      displayName: 'DraftVersion';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    requiresLawyerReview: {
      displayName: 'RequiresLawyerReview';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    reviewStatus: {
      displayName: 'ReviewStatus';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    templateId: {
      displayName: 'TemplateId';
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
   * Generate an AI document assembly draft for a case using the LegalSupportAdvisor.
   */
  export interface Params {
    readonly assemblyTimestamp: ActionParam.PrimitiveType<'timestamp'>;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly completenessScore: ActionParam.PrimitiveType<'double'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly draftVersion: ActionParam.PrimitiveType<'integer'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly requiresLawyerReview?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly reviewStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly templateId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Generate an AI document assembly draft for a case using the LegalSupportAdvisor.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createDocumentAssemblyDraft.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createDocumentAssemblyDraft.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Generate an AI document assembly draft for a case using the LegalSupportAdvisor.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} assemblyTimestamp
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"double">} completenessScore
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"integer">} draftVersion
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"boolean">} [requiresLawyerReview]
 * @param {ActionParam.PrimitiveType<"string">} [reviewStatus]
 * @param {ActionParam.PrimitiveType<"string">} [templateId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface createDocumentAssemblyDraft extends ActionDefinition<createDocumentAssemblyDraft.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createDocumentAssemblyDraft';
    description: 'Generate an AI document assembly draft for a case using the LegalSupportAdvisor.';
    displayName: 'Create Document Assembly Draft';
    modifiedEntities: {
      DocumentAssemblyDraft: {
        created: true;
        modified: false;
      };
    };
    parameters: createDocumentAssemblyDraft.ParamsDefinition;
    rid: 'ri.action.create-document-assembly-draft';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-document-assembly-draft';

    signatures: createDocumentAssemblyDraft.Signatures;
  };
  apiName: 'createDocumentAssemblyDraft';
  type: 'action';
  unsanitizedApiName: 'create-document-assembly-draft';
  osdkMetadata: typeof $osdkMetadata;
}

export const createDocumentAssemblyDraft: createDocumentAssemblyDraft = {
  apiName: 'createDocumentAssemblyDraft',
  type: 'action',
  unsanitizedApiName: 'create-document-assembly-draft',
  osdkMetadata: $osdkMetadata,
};
