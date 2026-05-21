import {
  buyFood,
  buySeed,
  createInitialState,
  debugSet,
  dismissEvent,
  eatHarvest,
  endTurn,
  fieldMaintenance,
  harvestTile,
  plantAll,
  plantTile,
  selectIrrigation,
  sellHarvest,
  spendFamilyTime,
  workOffFarm,
} from './engine';
import type { CropId, IrrigationStrategy, LocationId, State } from './types';

export type Action =
  | {
      type: 'START_GAME';
      location: LocationId;
      totalYears: 1 | 2 | 3;
      members?: number;
      farmName?: string;
      tutorialMode?: boolean;
      playerName?: string;
    }
  | { type: 'PLANT'; tileId: number; cropId: CropId }
  | { type: 'PLANT_ALL'; cropId: CropId }
  | { type: 'HARVEST'; tileId: number }
  | { type: 'BUY_SEED'; cropId: CropId; qty?: number }
  | { type: 'BUY_FOOD'; weeks: number }
  | { type: 'SELL_HARVEST'; cropId: CropId; qty?: number }
  | { type: 'EAT_HARVEST'; cropId: CropId; qty?: number }
  | { type: 'SELECT_IRRIGATION'; strategy: IrrigationStrategy }
  | { type: 'WORK_OFF_FARM' }
  | { type: 'FAMILY_TIME' }
  | { type: 'FIELD_MAINTENANCE' }
  | { type: 'END_TURN' }
  | { type: 'DISMISS_EVENT' }
  | {
      type: 'DEBUG_SET';
      patch: Partial<{
        money: number;
        morale: number;
        foodStores: number;
        actionPoints: number;
        seeds: Partial<Record<CropId, number>>;
        harvest: Partial<Record<CropId, number>>;
      }>;
    }
  | { type: 'RESET' };

export type GameStatus = 'setup' | 'playing' | 'ended';

export type Store = {
  status: GameStatus;
  state: State | null;
};

export const initialStore: Store = {
  status: 'setup',
  state: null,
};

export function reducer(store: Store, action: Action): Store {
  switch (action.type) {
    case 'START_GAME':
      return {
        status: 'playing',
        state: createInitialState(
          action.location,
          action.totalYears,
          action.members,
          action.farmName,
          action.tutorialMode,
          action.playerName,
        ),
      };
    case 'RESET':
      return initialStore;
    case 'DISMISS_EVENT':
      if (!store.state) return store;
      return { ...store, state: dismissEvent(store.state) };
    default:
      break;
  }

  if (!store.state) return store;

  let next: State = store.state;
  switch (action.type) {
    case 'PLANT':
      next = plantTile(store.state, action.tileId, action.cropId);
      break;
    case 'PLANT_ALL':
      next = plantAll(store.state, action.cropId);
      break;
    case 'HARVEST':
      next = harvestTile(store.state, action.tileId);
      break;
    case 'BUY_SEED':
      next = buySeed(store.state, action.cropId, action.qty ?? 1);
      break;
    case 'BUY_FOOD':
      next = buyFood(store.state, action.weeks);
      break;
    case 'SELL_HARVEST':
      next = sellHarvest(store.state, action.cropId, action.qty ?? 1);
      break;
    case 'EAT_HARVEST':
      next = eatHarvest(store.state, action.cropId, action.qty ?? 1);
      break;
    case 'SELECT_IRRIGATION':
      next = selectIrrigation(store.state, action.strategy);
      break;
    case 'WORK_OFF_FARM':
      next = workOffFarm(store.state);
      break;
    case 'FAMILY_TIME':
      next = spendFamilyTime(store.state);
      break;
    case 'FIELD_MAINTENANCE':
      next = fieldMaintenance(store.state);
      break;
    case 'END_TURN':
      next = endTurn(store.state);
      break;
    case 'DEBUG_SET':
      next = debugSet(store.state, action.patch);
      break;
  }

  return {
    status: next.flags.gameOver ? 'ended' : 'playing',
    state: next,
  };
}
