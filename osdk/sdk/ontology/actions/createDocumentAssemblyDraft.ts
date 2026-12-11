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
    assembledBy: {
      displayName: 'AssembledBy';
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
    draftId: {
      displayName: 'DraftId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    effectMode: {
      displayName: 'EffectMode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    readyForLawyerReview: {
      displayName: 'ReadyForLawyerReview';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    templateCode: {
      displayName: 'TemplateCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  export interface Params {
    readonly assembledBy?: ActionParam.PrimitiveType<'string'> | null;

    readonly caseId?: ActionParam.PrimitiveType<'string'> | null;

    readonly draftId?: ActionParam.PrimitiveType<'string'> | null;

    readonly effectMode?: ActionParam.PrimitiveType<'string'> | null;

    readonly readyForLawyerReview?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly templateCode?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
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
 *
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [assembledBy]
 * @param {ActionParam.PrimitiveType<"string">} [caseId]
 * @param {ActionParam.PrimitiveType<"string">} [draftId]
 * @param {ActionParam.PrimitiveType<"string">} [effectMode]
 * @param {ActionParam.PrimitiveType<"boolean">} [readyForLawyerReview]
 * @param {ActionParam.PrimitiveType<"string">} [templateCode]
 */
export interface createDocumentAssemblyDraft extends ActionDefinition<createDocumentAssemblyDraft.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createDocumentAssemblyDraft';
    description: '';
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
