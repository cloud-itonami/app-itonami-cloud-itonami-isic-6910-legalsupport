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
    caseId: {
      displayName: 'CaseId';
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
    kensaId: {
      displayName: 'KensaId';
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
    yakuwari: {
      displayName: 'Yakuwari';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  export interface Params {
    readonly aitegataKanyo?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly caseId?: ActionParam.PrimitiveType<'string'> | null;

    readonly disputeArisen?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly dokusenKoi?: ActionParam.PrimitiveType<'string'> | null;

    readonly eachOperationDoi?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly jimushoId?: ActionParam.PrimitiveType<'string'> | null;

    readonly kakuriTaisho?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly kenmuYakuwari?: ActionParam.PrimitiveType<'string'> | null;

    readonly kensaId?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly serviceMode?: ActionParam.PrimitiveType<'string'> | null;

    readonly taishoJimushoId?: ActionParam.PrimitiveType<'string'> | null;

    readonly taishoYakuwari?: ActionParam.PrimitiveType<'string'> | null;

    readonly yakuwari?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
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
 *
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [aitegataKanyo]
 * @param {ActionParam.PrimitiveType<"string">} [caseId]
 * @param {ActionParam.PrimitiveType<"boolean">} [disputeArisen]
 * @param {ActionParam.PrimitiveType<"string">} [dokusenKoi]
 * @param {ActionParam.PrimitiveType<"boolean">} [eachOperationDoi]
 * @param {ActionParam.PrimitiveType<"string">} [jimushoId]
 * @param {ActionParam.PrimitiveType<"boolean">} [kakuriTaisho]
 * @param {ActionParam.PrimitiveType<"string">} [kenmuYakuwari]
 * @param {ActionParam.PrimitiveType<"string">} [kensaId]
 * @param {ActionParam.PrimitiveType<"string">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"string">} [serviceMode]
 * @param {ActionParam.PrimitiveType<"string">} [taishoJimushoId]
 * @param {ActionParam.PrimitiveType<"string">} [taishoYakuwari]
 * @param {ActionParam.PrimitiveType<"string">} [yakuwari]
 */
export interface createRinriShohekiKensa extends ActionDefinition<createRinriShohekiKensa.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createRinriShohekiKensa';
    description: '';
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
