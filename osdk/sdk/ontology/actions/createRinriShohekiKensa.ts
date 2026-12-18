import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createRinriShohekiKensa {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    aitegataKanyo: {
      displayName: 'AitegataKanyo';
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
    caseId: {
      displayName: 'CaseId';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
    dokusenKoi: {
      displayName: 'DokusenKoi';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    eachOperationDoi: {
      displayName: 'EachOperationDoi';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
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
    jimushoId: {
      displayName: 'JimushoId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    kakuriTaisho: {
      displayName: 'KakuriTaisho';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    kenmuYakuwari: {
      displayName: 'KenmuYakuwari';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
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
    taishoJimushoId: {
      displayName: 'TaishoJimushoId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    taishoYakuwari: {
      displayName: 'TaishoYakuwari';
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
    yakuwari: {
      displayName: 'Yakuwari';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Record a 6-role romaji ethical wall and exclusive-practice boundary check for a case.
   */
  export interface Params {
    readonly aitegataKanyo?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly caseId: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly disputeArisen?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly dokusenKoi?: ActionParam.PrimitiveType<'string'> | null;

    readonly eachOperationDoi?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly jimushoId?: ActionParam.PrimitiveType<'string'> | null;

    readonly kakuriTaisho?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly kenmuYakuwari?: ActionParam.PrimitiveType<'string'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly serviceMode?: ActionParam.PrimitiveType<'string'> | null;

    readonly taishoJimushoId?: ActionParam.PrimitiveType<'string'> | null;

    readonly taishoYakuwari?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly yakuwari: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a 6-role romaji ethical wall and exclusive-practice boundary check for a case.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createRinriShohekiKensa.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createRinriShohekiKensa.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a 6-role romaji ethical wall and exclusive-practice boundary check for a case.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [aitegataKanyo]
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} caseId
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} [disputeArisen]
 * @param {ActionParam.PrimitiveType<"string">} [dokusenKoi]
 * @param {ActionParam.PrimitiveType<"boolean">} [eachOperationDoi]
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [jimushoId]
 * @param {ActionParam.PrimitiveType<"boolean">} [kakuriTaisho]
 * @param {ActionParam.PrimitiveType<"string">} [kenmuYakuwari]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"timestamp">} recordedAt
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} [serviceMode]
 * @param {ActionParam.PrimitiveType<"string">} [taishoJimushoId]
 * @param {ActionParam.PrimitiveType<"string">} [taishoYakuwari]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} yakuwari
 */
export interface createRinriShohekiKensa extends ActionDefinition<createRinriShohekiKensa.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createRinriShohekiKensa';
    description: 'Record a 6-role romaji ethical wall and exclusive-practice boundary check for a case.';
    displayName: 'Create Rinri Shoheki Kensa';
    modifiedEntities: {
      RinriShohekiKensa: {
        created: true;
        modified: false;
      };
    };
    parameters: createRinriShohekiKensa.ParamsDefinition;
    rid: 'ri.action.create-rinri-shoheki-kensa';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-rinri-shoheki-kensa';

    signatures: createRinriShohekiKensa.Signatures;
  };
  apiName: 'createRinriShohekiKensa';
  type: 'action';
  unsanitizedApiName: 'create-rinri-shoheki-kensa';
  osdkMetadata: typeof $osdkMetadata;
}

export const createRinriShohekiKensa: createRinriShohekiKensa = {
  apiName: 'createRinriShohekiKensa',
  type: 'action',
  unsanitizedApiName: 'create-rinri-shoheki-kensa',
  osdkMetadata: $osdkMetadata,
};
