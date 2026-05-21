export type LocationId = 'iowa' | 'california' | 'georgia';

export type CropId =
  // Iowa
  | 'corn'
  | 'soybeans'
  | 'winter_wheat'
  | 'hay'
  | 'sweet_corn'
  // California
  | 'tomatoes'
  | 'almonds'
  | 'strawberries'
  | 'lettuce'
  | 'grapes'
  // Georgia
  | 'peanuts'
  | 'cotton'
  | 'peaches'
  | 'sweet_potatoes'
  | 'collards';

export type SphereId = 'biosphere' | 'hydrosphere' | 'atmosphere' | 'geosphere';

export type SphereTable = Record<SphereId, string>;

export type Season = 'spring' | 'summer' | 'fall' | 'winter';

export type Crop = {
  id: CropId;
  name: string;
  emoji: string;
  plantWeeks: number[];
  growWeeks: number;
  harvestYield: number;
  waterNeed: 'low' | 'med' | 'high';
  soilDrain: number;
  sellPrice: number;
  ediblePerUnit: number;
  seedCost: number;
  isPerennial: boolean;
};

export type EventId =
  | 'drought'
  | 'flood'
  | 'pest_outbreak'
  | 'bumper_harvest'
  | 'hurricane'
  | 'blizzard'
  | 'wildfire_smoke'
  | 'aquifer_drawdown'
  | 'soil_erosion'
  | 'nitrogen_runoff'
  | 'mild_week';

export type EventSeverity = 'major' | 'minor';

export type EffectKind =
  | 'lose_moisture_all'
  | 'gain_moisture_all'
  | 'damage_crops'
  | 'destroy_crops'
  | 'soil_health_loss'
  | 'soil_health_gain'
  | 'yield_bonus'
  | 'yield_penalty'
  | 'money_delta'
  | 'morale_delta';

export type Effect = {
  kind: EffectKind;
  amount: number;
};

export type GameEvent = {
  id: EventId;
  name: string;
  /** Major events strike once a year; minor events a few times. */
  severity: EventSeverity;
  category: 'disaster' | 'bonus' | 'normal';
  description: string;
  sphereExplanation: SphereTable;
  spheresAffected: SphereId[];
  effects: Effect[];
  validLocations?: LocationId[];
  validSeasons?: Season[];
};

export type Tile = {
  id: number;
  crop: CropId | null;
  plantedWeek: number | null;
  plantedYear: number | null;
  growth: number;
  soilHealth: number;
  moisture: number;
  ready: boolean;
};

export type LogEntry = {
  id: number;
  week: number;
  year: number;
  kind: 'info' | 'event' | 'action' | 'warning' | 'success';
  message: string;
  eventId?: EventId;
};

export type Location = {
  id: LocationId;
  name: string;
  flavor: string;
  startingMoney: number;
  startingFood: number;
  soil: {
    type: 'loam' | 'sandy-loam' | 'clay';
    baselineFertility: number;
    erosionSusceptibility: number;
  };
  baselineRainBySeason: Record<Season, number>;
  availableCrops: CropId[];
  eventWeights: Partial<Record<EventId, number>>;
};

/** Player's chosen irrigation plan for the upcoming turn. */
export type IrrigationStrategy = 'skip' | 'targeted' | 'drip' | 'flood';

export type State = {
  location: LocationId;
  totalYears: 1 | 2 | 3;
  farmName: string;
  playerName: string;
  tutorialMode: boolean;
  week: number;
  year: number;
  money: number;
  family: {
    members: number;
    foodStores: number;
    morale: number;
  };
  inventory: {
    seeds: Partial<Record<CropId, number>>;
    harvest: Partial<Record<CropId, number>>;
  };
  tiles: Tile[];
  log: LogEntry[];
  sphereImpact: Record<SphereId, number>;
  flags: {
    gameOver: boolean;
    won: boolean;
    gameOverReason?: 'bankruptcy' | 'starvation';
  };
  pendingEvent: EventId | null;
  _nextLogId: number;

  /** ── New in v2 ─────────────────────────────────────────────────── */
  /** Action points (labor) available this turn. */
  actionPoints: number;
  /** Cap that AP resets to on End Turn. */
  actionPointsMax: number;
  /** Irrigation plan chosen for the next End Turn. */
  irrigation: IrrigationStrategy;
  /** Per-year cap counters; reset on year rollover. */
  eventsThisYear: { major: number; minor: number };
};
