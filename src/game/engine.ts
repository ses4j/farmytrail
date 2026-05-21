import { CROPS } from './data/crops';
import { EVENTS } from './data/events';
import { LOCATIONS } from './data/locations';
import type {
  CropId,
  Effect,
  EventId,
  EventSeverity,
  GameEvent,
  IrrigationStrategy,
  LocationId,
  LogEntry,
  Season,
  State,
  Tile,
} from './types';

// ── Constants ──────────────────────────────────────────────────────────
export const WEEKS_PER_YEAR = 52;
export const WEEKS_PER_TURN = 3;
export const GRID_SIZE = 36;
export const STARTING_WEEK = 4; // late winter — gives the player some "prep" turns
export const ACTION_POINTS_MAX = 6;

export const FOOD_PER_FAMILY_MEMBER_PER_WEEK = 1;
/** A "week of food" feeds the whole family for one week. Costs the same regardless of size. */
export const FOOD_MARKET_PRICE_PER_WEEK = 100;
export const WEEKLY_LIVING_BASE = 60;
export const WEEKLY_LIVING_PER_MEMBER = 35;
export const FAMILY_TIME_COST_PER_MEMBER = 15;
export const FAMILY_TIME_MORALE = 12;
export const FIELD_MAINTENANCE_COST = 60;
export const FIELD_MAINTENANCE_SOIL = 5;
export const OFF_FARM_WORK_PAY = 420;
export const OFF_FARM_WORK_MORALE = -5;

export function weeklyLivingCost(members: number): number {
  return WEEKLY_LIVING_BASE + WEEKLY_LIVING_PER_MEMBER * members;
}
export function familyTimeCost(members: number): number {
  return FAMILY_TIME_COST_PER_MEMBER * members;
}

/** Base AP scales with family size; morale modifies it. */
export function computeMaxAP(family: { members: number; morale: number }): number {
  const base = 2 + family.members; // 2 members → 4 AP, 6 members → 8 AP
  let mod = 0;
  if (family.morale < 20) mod = -3;
  else if (family.morale < 40) mod = -2;
  else if (family.morale < 70) mod = -1;
  return Math.max(1, base + mod);
}
export function moraleAPModifier(morale: number): number {
  if (morale < 20) return -3;
  if (morale < 40) return -2;
  if (morale < 70) return -1;
  return 0;
}

// Major / minor event probability per turn. Average over ~17 turns/year
// yields roughly 1 major + 5 minor per year.
const MAJOR_EVENT_PROB_PER_TURN = 1 / 17;   // ≈ 5.9%
const MINOR_EVENT_PROB_PER_TURN = 5 / 17;   // ≈ 29.4%
const MAJOR_PER_YEAR_CAP = 1;
const MINOR_PER_YEAR_CAP = 5;

// AP costs.
export const AP_COST = {
  plant: 1,
  harvest: 1,
  workOffFarm: 3,
  familyTime: 2,
  fieldMaintenance: 2,
  // Flood = fast / low labor but wasteful. Drip = slow setup / high labor but efficient.
  irrigation: { skip: 0, targeted: 2, drip: 3, flood: 1 } as Record<IrrigationStrategy, number>,
};


// ── Pure helpers ───────────────────────────────────────────────────────

/** Typical seasonal temperatures (°F) per location, used for the header readout. */
const SEASON_TEMPERATURE_F: Record<LocationId, Record<Season, number>> = {
  iowa: { winter: 28, spring: 58, summer: 82, fall: 54 },
  california: { winter: 52, spring: 66, summer: 90, fall: 72 },
  georgia: { winter: 50, spring: 70, summer: 86, fall: 66 },
};

/** Returns { F, C, K } for the current location + week. */
export function currentTemperature(
  location: LocationId,
  week: number,
): { f: number; c: number; k: number } {
  const f = SEASON_TEMPERATURE_F[location][seasonForWeek(week)];
  const c = Math.round(((f - 32) * 5) / 9);
  const k = Math.round(c + 273.15);
  return { f, c, k };
}

export function seasonForWeek(week: number): Season {
  const w = ((week - 1) % WEEKS_PER_YEAR) + 1;
  if (w >= 10 && w <= 22) return 'spring';
  if (w >= 23 && w <= 35) return 'summer';
  if (w >= 36 && w <= 48) return 'fall';
  return 'winter';
}

export function rollWeighted<T extends string>(
  weights: Partial<Record<T, number>>,
  rand: () => number = Math.random,
): T | null {
  const entries = (Object.entries(weights) as [T, number | undefined][]).filter(
    ([, w]) => (w ?? 0) > 0,
  );
  const total = entries.reduce((sum, [, w]) => sum + (w ?? 0), 0);
  if (total <= 0) return null;
  let r = rand() * total;
  for (const [key, w] of entries) {
    r -= w ?? 0;
    if (r <= 0) return key;
  }
  return entries[entries.length - 1][0];
}

const WATER_NEED_COST: Record<'low' | 'med' | 'high', number> = {
  low: 3,
  med: 6,
  high: 10,
};

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function emptyTile(id: number, soil: number): Tile {
  return {
    id,
    crop: null,
    plantedWeek: null,
    plantedYear: null,
    growth: 0,
    soilHealth: soil,
    moisture: 50,
    ready: false,
  };
}

export function createInitialState(
  location: LocationId,
  totalYears: 1 | 2 | 3,
  members = 4,
  farmName = 'My Farm',
  tutorialMode = false,
  playerName = 'Farmer',
): State {
  const loc = LOCATIONS[location];
  const family = { members, foodStores: members * 14, morale: 75 };
  const maxAP = computeMaxAP(family);
  return {
    location,
    totalYears,
    farmName,
    playerName,
    tutorialMode,
    week: STARTING_WEEK,
    year: 1,
    money: loc.startingMoney,
    family,
    inventory: { seeds: starterSeedsFor(location), harvest: {} },
    tiles: Array.from({ length: GRID_SIZE }, (_, i) =>
      emptyTile(i, loc.soil.baselineFertility),
    ),
    log: [
      {
        id: 1,
        week: STARTING_WEEK,
        year: 1,
        kind: 'info',
        message: `${loc.name}: ${loc.flavor}`,
      },
      {
        id: 2,
        week: STARTING_WEEK,
        year: 1,
        kind: 'info',
        message:
          'It is late winter. Most crops are not yet in season. Spend your action points on field maintenance, family time, or off-farm work to prep for the planting season.',
      },
    ],
    sphereImpact: { biosphere: 0, hydrosphere: 0, atmosphere: 0, geosphere: 0 },
    flags: { gameOver: false, won: false },
    pendingEvent: null,
    _nextLogId: 3,
    actionPoints: maxAP,
    actionPointsMax: maxAP,
    irrigation: 'skip',
    eventsThisYear: { major: 0, minor: 0 },
  };
}

function starterSeedsFor(location: LocationId): Partial<Record<CropId, number>> {
  const loc = LOCATIONS[location];
  const seeds: Partial<Record<CropId, number>> = {};
  for (const cropId of loc.availableCrops) {
    seeds[cropId] = CROPS[cropId].isPerennial ? 1 : 3;
  }
  return seeds;
}

function pushLog(state: State, entry: Omit<LogEntry, 'id'>): State {
  const id = state._nextLogId;
  return {
    ...state,
    log: [{ id, ...entry }, ...state.log].slice(0, 80),
    _nextLogId: id + 1,
  };
}

function spendAP(state: State, cost: number): State {
  return { ...state, actionPoints: Math.max(0, state.actionPoints - cost) };
}

// ── Player actions ─────────────────────────────────────────────────────

export function plantTile(state: State, tileId: number, cropId: CropId): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  if (state.actionPoints < AP_COST.plant) return notEnoughAP(state, 'plant');
  const tile = state.tiles[tileId];
  if (!tile || tile.crop) return state;

  const crop = CROPS[cropId];
  const loc = LOCATIONS[state.location];
  if (!loc.availableCrops.includes(cropId)) return state;

  const seedCount = state.inventory.seeds[cropId] ?? 0;
  if (seedCount <= 0) return state;

  const weekOfYear = ((state.week - 1) % WEEKS_PER_YEAR) + 1;
  if (!crop.plantWeeks.includes(weekOfYear)) {
    return pushLog(state, {
      week: state.week,
      year: state.year,
      kind: 'warning',
      message: `It's too ${weekOfYear < crop.plantWeeks[0] ? 'early' : 'late'} in the year to plant ${crop.name}.`,
    });
  }

  const newTiles = state.tiles.slice();
  newTiles[tileId] = {
    ...tile,
    crop: cropId,
    plantedWeek: state.week,
    plantedYear: state.year,
    growth: 0,
    ready: false,
  };
  return pushLog(
    spendAP(
      {
        ...state,
        tiles: newTiles,
        inventory: {
          ...state.inventory,
          seeds: { ...state.inventory.seeds, [cropId]: seedCount - 1 },
        },
      },
      AP_COST.plant,
    ),
    {
      week: state.week,
      year: state.year,
      kind: 'action',
      message: `Planted ${crop.name} on tile #${tileId + 1}. (-${AP_COST.plant} AP)`,
    },
  );
}

/**
 * Plant as many empty tiles as possible with the given crop. Stops when:
 *  - out of seeds for that crop
 *  - out of empty tiles
 *  - out of action points
 *  - crop is out of season for the current week
 *
 * Logs a single summary line at the end (so the event log doesn't get spammed).
 */
export function plantAll(state: State, cropId: CropId): State {
  if (state.flags.gameOver || state.pendingEvent) return state;

  const crop = CROPS[cropId];
  const loc = LOCATIONS[state.location];
  if (!loc.availableCrops.includes(cropId)) return state;

  const weekOfYear = ((state.week - 1) % WEEKS_PER_YEAR) + 1;
  if (!crop.plantWeeks.includes(weekOfYear)) {
    return pushLog(state, {
      week: state.week,
      year: state.year,
      kind: 'warning',
      message: `It's too ${weekOfYear < crop.plantWeeks[0] ? 'early' : 'late'} in the year to plant ${crop.name}.`,
    });
  }

  let s: State = state;
  let planted = 0;

  for (let i = 0; i < s.tiles.length; i++) {
    if (s.actionPoints < AP_COST.plant) break;
    const seedCount = s.inventory.seeds[cropId] ?? 0;
    if (seedCount <= 0) break;
    const tile = s.tiles[i];
    if (tile.crop) continue;

    const newTiles = s.tiles.slice();
    newTiles[i] = {
      ...tile,
      crop: cropId,
      plantedWeek: s.week,
      plantedYear: s.year,
      growth: 0,
      ready: false,
    };
    s = {
      ...s,
      tiles: newTiles,
      actionPoints: s.actionPoints - AP_COST.plant,
      inventory: {
        ...s.inventory,
        seeds: { ...s.inventory.seeds, [cropId]: seedCount - 1 },
      },
    };
    planted++;
  }

  if (planted === 0) {
    return pushLog(s, {
      week: s.week,
      year: s.year,
      kind: 'warning',
      message: `Couldn't plant ${crop.name}: no seeds, no empty tiles, or not enough AP.`,
    });
  }

  return pushLog(s, {
    week: s.week,
    year: s.year,
    kind: 'action',
    message: `Plant All: planted ${planted}× ${crop.name} (-${planted} AP, -${planted} seeds).`,
  });
}

export function harvestTile(state: State, tileId: number): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  if (state.actionPoints < AP_COST.harvest) return notEnoughAP(state, 'harvest');
  const tile = state.tiles[tileId];
  if (!tile || !tile.crop || !tile.ready) return state;

  const crop = CROPS[tile.crop];
  const yieldMultiplier = clamp(tile.soilHealth / 80, 0.4, 1.4);
  const moistureMultiplier = clamp(tile.moisture / 70, 0.5, 1.2);
  const units = Math.max(
    1,
    Math.round(crop.harvestYield * yieldMultiplier * moistureMultiplier),
  );

  const newTiles = state.tiles.slice();
  if (crop.isPerennial) {
    newTiles[tileId] = {
      ...tile,
      growth: 30,
      ready: false,
      soilHealth: clamp(tile.soilHealth - 2, 0, 100),
    };
  } else {
    newTiles[tileId] = emptyTile(
      tile.id,
      clamp(tile.soilHealth - crop.soilDrain, 0, 100),
    );
  }

  const newHarvest = { ...state.inventory.harvest };
  newHarvest[crop.id] = (newHarvest[crop.id] ?? 0) + units;

  return pushLog(
    spendAP(
      {
        ...state,
        tiles: newTiles,
        inventory: { ...state.inventory, harvest: newHarvest },
      },
      AP_COST.harvest,
    ),
    {
      week: state.week,
      year: state.year,
      kind: 'success',
      message: `Harvested ${units} units of ${crop.name} from tile #${tileId + 1}. (-${AP_COST.harvest} AP)`,
    },
  );
}

export function buySeed(state: State, cropId: CropId, qty = 1): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  const crop = CROPS[cropId];
  const loc = LOCATIONS[state.location];
  if (!loc.availableCrops.includes(cropId)) return state;
  const cost = crop.seedCost * qty;
  if (state.money < cost) return state;
  const seeds = { ...state.inventory.seeds };
  seeds[cropId] = (seeds[cropId] ?? 0) + qty;
  return pushLog(
    {
      ...state,
      money: state.money - cost,
      inventory: { ...state.inventory, seeds },
    },
    {
      week: state.week,
      year: state.year,
      kind: 'action',
      message: `Bought ${qty}× ${crop.name} seed (-$${cost}).`,
    },
  );
}

export function sellHarvest(state: State, cropId: CropId, qty = 1): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  const crop = CROPS[cropId];
  const have = state.inventory.harvest[cropId] ?? 0;
  const sellQty = Math.min(qty, have);
  if (sellQty <= 0) return state;
  const proceeds = crop.sellPrice * sellQty;
  const harvest = { ...state.inventory.harvest };
  harvest[cropId] = have - sellQty;
  return pushLog(
    {
      ...state,
      money: state.money + proceeds,
      inventory: { ...state.inventory, harvest },
    },
    {
      week: state.week,
      year: state.year,
      kind: 'action',
      message: `Sold ${sellQty}× ${crop.name} for $${proceeds}.`,
    },
  );
}

export function eatHarvest(state: State, cropId: CropId, qty = 1): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  const crop = CROPS[cropId];
  if (crop.ediblePerUnit <= 0) return state;
  const have = state.inventory.harvest[cropId] ?? 0;
  const eatQty = Math.min(qty, have);
  if (eatQty <= 0) return state;
  const food = eatQty * crop.ediblePerUnit;
  const harvest = { ...state.inventory.harvest };
  harvest[cropId] = have - eatQty;
  return pushLog(
    {
      ...state,
      family: { ...state.family, foodStores: state.family.foodStores + food },
      inventory: { ...state.inventory, harvest },
    },
    {
      week: state.week,
      year: state.year,
      kind: 'action',
      message: `Stored ${eatQty}× ${crop.name} as food (+${food} food units).`,
    },
  );
}

export function buyFood(state: State, weeks: number): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  if (weeks <= 0) return state;
  const cost = weeks * FOOD_MARKET_PRICE_PER_WEEK;
  if (state.money < cost) return state;
  const units = weeks * state.family.members;
  return pushLog(
    {
      ...state,
      money: state.money - cost,
      family: { ...state.family, foodStores: state.family.foodStores + units },
    },
    {
      week: state.week,
      year: state.year,
      kind: 'action',
      message: `Bought ${weeks} week${weeks === 1 ? '' : 's'} of food (${units} unit${units === 1 ? '' : 's'}) at the market (-$${cost}).`,
    },
  );
}

export function selectIrrigation(
  state: State,
  strategy: IrrigationStrategy,
): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  // Reserve AP at the time the strategy is chosen, so other actions can't
  // over-spend. Switching strategies refunds/charges the difference.
  const oldCost = AP_COST.irrigation[state.irrigation];
  const newCost = AP_COST.irrigation[strategy];
  const delta = newCost - oldCost;
  if (delta > 0 && state.actionPoints < delta) {
    return pushLog(state, {
      week: state.week,
      year: state.year,
      kind: 'warning',
      message: `Cannot switch irrigation to ${strategy} — need ${delta} more AP this turn.`,
    });
  }
  return {
    ...state,
    irrigation: strategy,
    actionPoints: state.actionPoints - delta,
  };
}

export function workOffFarm(state: State): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  if (state.actionPoints < AP_COST.workOffFarm) return notEnoughAP(state, 'off-farm work');
  return pushLog(
    spendAP(
      {
        ...state,
        money: state.money + OFF_FARM_WORK_PAY,
        family: {
          ...state.family,
          morale: clamp(state.family.morale + OFF_FARM_WORK_MORALE, 0, 100),
        },
      },
      AP_COST.workOffFarm,
    ),
    {
      week: state.week,
      year: state.year,
      kind: 'action',
      message: `Worked in town for the week (+$${OFF_FARM_WORK_PAY}, ${OFF_FARM_WORK_MORALE} morale, -${AP_COST.workOffFarm} AP).`,
    },
  );
}

export function spendFamilyTime(state: State): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  if (state.actionPoints < AP_COST.familyTime) return notEnoughAP(state, 'family time');
  const cost = familyTimeCost(state.family.members);
  if (state.money < cost) return state;
  return pushLog(
    spendAP(
      {
        ...state,
        money: state.money - cost,
        family: {
          ...state.family,
          morale: clamp(state.family.morale + FAMILY_TIME_MORALE, 0, 100),
        },
      },
      AP_COST.familyTime,
    ),
    {
      week: state.week,
      year: state.year,
      kind: 'action',
      message: `Spent quality time with the family (+${FAMILY_TIME_MORALE} morale, -$${cost}, -${AP_COST.familyTime} AP).`,
    },
  );
}

export function fieldMaintenance(state: State): State {
  if (state.flags.gameOver || state.pendingEvent) return state;
  if (state.actionPoints < AP_COST.fieldMaintenance) return notEnoughAP(state, 'field maintenance');
  if (state.money < FIELD_MAINTENANCE_COST) return state;
  const tiles = state.tiles.map((t) => ({
    ...t,
    soilHealth: clamp(t.soilHealth + FIELD_MAINTENANCE_SOIL, 0, 100),
  }));
  return pushLog(
    spendAP(
      {
        ...state,
        money: state.money - FIELD_MAINTENANCE_COST,
        tiles,
        sphereImpact: {
          ...state.sphereImpact,
          biosphere: state.sphereImpact.biosphere + 1,
          geosphere: state.sphereImpact.geosphere + 1,
        },
      },
      AP_COST.fieldMaintenance,
    ),
    {
      week: state.week,
      year: state.year,
      kind: 'action',
      message: `Tilled, composted, and repaired (+${FIELD_MAINTENANCE_SOIL} soil to every tile, -$${FIELD_MAINTENANCE_COST}, -${AP_COST.fieldMaintenance} AP).`,
    },
  );
}

function notEnoughAP(state: State, what: string): State {
  return pushLog(state, {
    week: state.week,
    year: state.year,
    kind: 'warning',
    message: `Not enough action points for ${what}. End the turn to reset AP.`,
  });
}

// ── Irrigation ─────────────────────────────────────────────────────────

function applyIrrigation(state: State): State {
  const strategy = state.irrigation;
  if (strategy === 'skip') return state;

  let tiles = state.tiles;
  let money = state.money;
  let log: string | null = null;
  let hydroBump = 0;

  switch (strategy) {
    case 'targeted': {
      let watered = 0;
      tiles = state.tiles.map((t) => {
        if (t.moisture < 40 && t.crop) {
          watered++;
          return { ...t, moisture: clamp(t.moisture + 30, 0, 100) };
        }
        return t;
      });
      const cost = watered * 25;
      if (cost > state.money) {
        return pushLog(state, {
          week: state.week,
          year: state.year,
          kind: 'warning',
          message: `Targeted irrigation skipped — you can't afford to water ${watered} tiles ($${cost}).`,
        });
      }
      money -= cost;
      log = `Targeted irrigation: watered ${watered} dry tile(s). (-$${cost})`;
      break;
    }
    case 'drip': {
      const plantedCount = state.tiles.filter((t) => t.crop).length;
      const cost = 50 + plantedCount * 5;
      if (cost > state.money) {
        return pushLog(state, {
          week: state.week,
          year: state.year,
          kind: 'warning',
          message: `Drip irrigation skipped — costs $${cost}, you have $${state.money}.`,
        });
      }
      tiles = state.tiles.map((t) =>
        t.crop ? { ...t, moisture: clamp(t.moisture + 25, 0, 100) } : t,
      );
      money -= cost;
      log = `Drip irrigation: efficient watering on every planted tile (+25 moisture). (-$${cost})`;
      hydroBump = 0; // drip is water-efficient, no extra hydrosphere hit
      break;
    }
    case 'flood': {
      const cost = 380;
      if (cost > state.money) {
        return pushLog(state, {
          week: state.week,
          year: state.year,
          kind: 'warning',
          message: `Flood irrigation skipped — costs $${cost}, you have $${state.money}.`,
        });
      }
      tiles = state.tiles.map((t) => ({
        ...t,
        moisture: clamp(t.moisture + 50, 0, 100),
        // flood erodes a little
        soilHealth: clamp(t.soilHealth - 1, 0, 100),
      }));
      money -= cost;
      log = `Flood irrigation: drenched every tile (+50 moisture, slight soil erosion). (-$${cost}) Hydrosphere takes a hit.`;
      hydroBump = 2;
      break;
    }
  }

  let s: State = { ...state, tiles, money };
  if (hydroBump > 0) {
    s = {
      ...s,
      sphereImpact: {
        ...s.sphereImpact,
        hydrosphere: s.sphereImpact.hydrosphere + hydroBump,
      },
    };
  }
  if (log) {
    s = pushLog(s, {
      week: s.week,
      year: s.year,
      kind: 'action',
      message: log,
    });
  }
  return s;
}

// ── Turn loop ──────────────────────────────────────────────────────────

/**
 * The user-level "End Turn" advances WEEKS_PER_TURN weeks, applying
 * the chosen irrigation plan once at the start of the turn.
 */
export function endTurn(state: State, rand: () => number = Math.random): State {
  if (state.flags.gameOver || state.pendingEvent) return state;

  // 1. Apply irrigation at the start of the turn (one-time effect).
  let s: State = applyIrrigation(state);

  // 2. Tick each week within the turn.
  for (let i = 0; i < WEEKS_PER_TURN; i++) {
    s = tickWeek(s, rand);
    if (s.flags.gameOver) return s;
    if (s.pendingEvent) {
      // Stop the loop on the first event — the player needs to dismiss it
      // before any more weeks roll. The remaining weeks happen on their
      // next "End Turn" implicitly because we don't decrement AP yet.
      break;
    }
  }

  // 3. Reset AP for the next turn — recompute the cap so morale changes apply.
  const maxAP = computeMaxAP(s.family);
  s = { ...s, actionPoints: maxAP, actionPointsMax: maxAP };
  // 4. Reset irrigation to 'skip' so the player has to think next turn.
  s = { ...s, irrigation: 'skip' };

  return s;
}

function tickWeek(state: State, rand: () => number): State {
  // a. Advance the week.
  let week = state.week + 1;
  let year = state.year;
  let eventsThisYear = state.eventsThisYear;
  if (week > WEEKS_PER_YEAR) {
    week = 1;
    year += 1;
    eventsThisYear = { major: 0, minor: 0 };
  }
  const season = seasonForWeek(week);
  const loc = LOCATIONS[state.location];

  let s: State = { ...state, week, year, eventsThisYear };

  // b. Weather (rainfall) into tiles' moisture.
  const baseRain = loc.baselineRainBySeason[season];
  const rainJitter = (rand() - 0.5) * 8;
  const rainfall = Math.max(0, baseRain + rainJitter);
  s = applyWeatherToTiles(s, rainfall);

  // c. Event roll, respecting per-year severity caps.
  const event = pickEvent(s, season, rand);
  if (event) {
    s = applyEvent(s, event);
  }

  // d. Growth tick.
  s = growthTick(s, rand, season);

  // e. Family upkeep (weekly).
  s = familyUpkeep(s);

  // f. Lose/win checks.
  s = checkEndConditions(s);

  return s;
}

function pickEvent(
  state: State,
  season: Season,
  rand: () => number,
): GameEvent | null {
  // Decide severity tier first.
  let severity: EventSeverity | null = null;

  const majorRoom = state.eventsThisYear.major < MAJOR_PER_YEAR_CAP;
  const minorRoom = state.eventsThisYear.minor < MINOR_PER_YEAR_CAP;

  if (majorRoom && rand() < MAJOR_EVENT_PROB_PER_TURN / WEEKS_PER_TURN) {
    severity = 'major';
  } else if (minorRoom && rand() < MINOR_EVENT_PROB_PER_TURN / WEEKS_PER_TURN) {
    severity = 'minor';
  }
  if (!severity) return null;

  // Pick an event of that severity, weighted by location.
  const loc = LOCATIONS[state.location];
  const weights: Partial<Record<EventId, number>> = {};
  for (const [eid, baseWeight] of Object.entries(loc.eventWeights) as [
    EventId,
    number,
  ][]) {
    const evt = EVENTS[eid];
    if (!evt || !baseWeight) continue;
    if (evt.severity !== severity) continue;
    if (evt.validLocations && !evt.validLocations.includes(state.location))
      continue;
    if (evt.validSeasons && !evt.validSeasons.includes(season)) continue;
    weights[eid] = baseWeight;
  }
  const eventId = rollWeighted(weights, rand);
  return eventId ? EVENTS[eventId] : null;
}

function applyWeatherToTiles(state: State, rainfall: number): State {
  const tiles = state.tiles.map((t) => {
    if (!t.crop) {
      return { ...t, moisture: clamp(t.moisture + rainfall * 0.6, 0, 100) };
    }
    const crop = CROPS[t.crop];
    const drink = WATER_NEED_COST[crop.waterNeed];
    return { ...t, moisture: clamp(t.moisture + rainfall - drink, 0, 100) };
  });
  return { ...state, tiles };
}

/** Growth-speed multiplier from the current season — warmer = faster. */
export const SEASON_GROWTH: Record<Season, number> = {
  spring: 1.05,
  summer: 1.20,
  fall: 0.90,
  winter: 0.50,
};

/**
 * Estimate how many more weeks until the tile is ready to harvest, assuming
 * its current conditions and the current season hold. Returns null for empty
 * or already-ready tiles.
 */
export function expectedWeeksToReady(
  tile: import('./types').Tile,
  season: Season,
): number | null {
  if (!tile.crop || tile.ready) return null;
  const crop = CROPS[tile.crop];
  const moistureFactor = tile.moisture < 20 ? 0.3 : tile.moisture < 40 ? 0.7 : 1;
  const soilFactor = tile.soilHealth < 30 ? 0.5 : tile.soilHealth < 60 ? 0.85 : 1;
  const seasonFactor = SEASON_GROWTH[season];
  // Assume average luck (1.0) for the estimate.
  const perTickGain =
    (100 / crop.growWeeks) * moistureFactor * soilFactor * seasonFactor;
  if (perTickGain <= 0) return null;
  return Math.ceil((100 - tile.growth) / perTickGain);
}

function growthTick(state: State, rand: () => number, season: Season): State {
  const weatherFactor = SEASON_GROWTH[season];
  const tiles = state.tiles.map((t) => {
    if (!t.crop) return t;
    const crop = CROPS[t.crop];
    const moistureFactor = t.moisture < 20 ? 0.3 : t.moisture < 40 ? 0.7 : 1;
    const soilFactor = t.soilHealth < 30 ? 0.5 : t.soilHealth < 60 ? 0.85 : 1;
    // Luck: a random nudge each week so two identical tiles drift apart.
    const luckFactor = 0.75 + rand() * 0.5; // 0.75 - 1.25
    const perTickGain =
      (100 / crop.growWeeks) *
      moistureFactor *
      soilFactor *
      weatherFactor *
      luckFactor;
    const growth = clamp(t.growth + perTickGain, 0, 100);
    const ready = growth >= 100;
    const soilHealth = clamp(t.soilHealth - crop.soilDrain * 0.25, 0, 100);
    return { ...t, growth, ready, soilHealth };
  });
  return { ...state, tiles };
}

function familyUpkeep(state: State): State {
  const need = state.family.members * FOOD_PER_FAMILY_MEMBER_PER_WEEK;
  const money = state.money - weeklyLivingCost(state.family.members);
  let s = state;

  if (state.family.foodStores < need) {
    // Couldn't feed the family this week — buy food at the market between turns next time.
    return pushLog(
      {
        ...s,
        money,
        family: { ...s.family, foodStores: 0 },
        flags: { gameOver: true, won: false, gameOverReason: 'starvation' },
      },
      {
        week: s.week,
        year: s.year,
        kind: 'warning',
        message:
          'The family had no food this week. They cannot go on without buying food at the market.',
      },
    );
  }

  return {
    ...s,
    money,
    family: { ...s.family, foodStores: s.family.foodStores - need },
  };
}

function checkEndConditions(state: State): State {
  if (state.flags.gameOver) return state;

  // Note: running out of money is NOT game over — you can go into the red.

  if (state.year > state.totalYears) {
    return pushLog(
      { ...state, flags: { gameOver: true, won: true } },
      {
        week: state.week,
        year: state.year,
        kind: 'success',
        message: `You made it! ${state.totalYears} year${state.totalYears === 1 ? '' : 's'} of farming complete.`,
      },
    );
  }

  return state;
}

// ── Event application ─────────────────────────────────────────────────

export function applyEvent(state: State, event: GameEvent): State {
  let s: State = state;
  s = applyEffects(s, event.effects);
  for (const sphere of event.spheresAffected) {
    s = {
      ...s,
      sphereImpact: { ...s.sphereImpact, [sphere]: s.sphereImpact[sphere] + 1 },
    };
  }
  // Increment per-year severity counter.
  s = {
    ...s,
    eventsThisYear: {
      ...s.eventsThisYear,
      [event.severity]: s.eventsThisYear[event.severity] + 1,
    },
  };
  s = pushLog(s, {
    week: s.week,
    year: s.year,
    kind: event.category === 'bonus' ? 'success' : 'event',
    message: event.name,
    eventId: event.id,
  });
  if (event.category !== 'normal') {
    s = { ...s, pendingEvent: event.id };
  }
  return s;
}

export function applyEffects(state: State, effects: Effect[]): State {
  let s: State = state;
  for (const effect of effects) {
    switch (effect.kind) {
      case 'lose_moisture_all':
        s = {
          ...s,
          tiles: s.tiles.map((t) => ({
            ...t,
            moisture: clamp(t.moisture - effect.amount, 0, 100),
          })),
        };
        break;
      case 'gain_moisture_all':
        s = {
          ...s,
          tiles: s.tiles.map((t) => ({
            ...t,
            moisture: clamp(t.moisture + effect.amount, 0, 100),
          })),
        };
        break;
      case 'damage_crops':
        s = {
          ...s,
          tiles: s.tiles.map((t) =>
            t.crop ? { ...t, growth: clamp(t.growth - effect.amount, 0, 100) } : t,
          ),
        };
        break;
      case 'destroy_crops':
        s = {
          ...s,
          tiles: s.tiles.map((t) => {
            if (!t.crop) return t;
            const survives = Math.random() > effect.amount / 100;
            if (survives) {
              return { ...t, growth: clamp(t.growth - effect.amount / 2, 0, 100) };
            }
            return emptyTile(t.id, clamp(t.soilHealth - 5, 0, 100));
          }),
        };
        break;
      case 'soil_health_loss':
        s = {
          ...s,
          tiles: s.tiles.map((t) => ({
            ...t,
            soilHealth: clamp(t.soilHealth - effect.amount, 0, 100),
          })),
        };
        break;
      case 'soil_health_gain':
        s = {
          ...s,
          tiles: s.tiles.map((t) => ({
            ...t,
            soilHealth: clamp(t.soilHealth + effect.amount, 0, 100),
          })),
        };
        break;
      case 'yield_bonus':
        s = {
          ...s,
          tiles: s.tiles.map((t) =>
            t.crop ? { ...t, growth: clamp(t.growth + 10, 0, 100) } : t,
          ),
        };
        void effect.amount;
        break;
      case 'yield_penalty':
        s = {
          ...s,
          tiles: s.tiles.map((t) =>
            t.crop ? { ...t, growth: clamp(t.growth - 5, 0, 100) } : t,
          ),
        };
        void effect.amount;
        break;
      case 'money_delta':
        s = { ...s, money: s.money + effect.amount };
        break;
      case 'morale_delta':
        s = {
          ...s,
          family: {
            ...s.family,
            morale: clamp(s.family.morale + effect.amount, 0, 100),
          },
        };
        break;
    }
  }
  return s;
}

export function dismissEvent(state: State): State {
  if (!state.pendingEvent) return state;
  return { ...state, pendingEvent: null };
}

// ── Debug ─────────────────────────────────────────────────────────────

export function debugSet(
  state: State,
  patch: Partial<{
    money: number;
    morale: number;
    foodStores: number;
    actionPoints: number;
    seeds: Partial<Record<CropId, number>>;
    harvest: Partial<Record<CropId, number>>;
  }>,
): State {
  let s: State = state;
  if (patch.money !== undefined) s = { ...s, money: patch.money };
  if (patch.actionPoints !== undefined)
    s = { ...s, actionPoints: clamp(patch.actionPoints, 0, 99) };
  if (patch.morale !== undefined)
    s = { ...s, family: { ...s.family, morale: clamp(patch.morale, 0, 100) } };
  if (patch.foodStores !== undefined)
    s = { ...s, family: { ...s.family, foodStores: patch.foodStores } };
  if (patch.seeds)
    s = {
      ...s,
      inventory: { ...s.inventory, seeds: { ...s.inventory.seeds, ...patch.seeds } },
    };
  if (patch.harvest)
    s = {
      ...s,
      inventory: { ...s.inventory, harvest: { ...s.inventory.harvest, ...patch.harvest } },
    };
  return pushLog(s, {
    week: s.week,
    year: s.year,
    kind: 'info',
    message: '(debug) State edited manually.',
  });
}
