import { describe, expect, it } from 'vitest';
import { EVENTS } from './data/events';
import {
  applyEffects,
  applyEvent,
  buyFood,
  createInitialState,
  endTurn,
  fieldMaintenance,
  plantTile,
  rollWeighted,
  seasonForWeek,
  selectIrrigation,
  spendFamilyTime,
  workOffFarm,
  ACTION_POINTS_MAX,
  AP_COST,
  WEEKS_PER_TURN,
} from './engine';

describe('seasonForWeek', () => {
  it('returns spring/summer/fall/winter for representative weeks', () => {
    expect(seasonForWeek(1)).toBe('winter');
    expect(seasonForWeek(15)).toBe('spring');
    expect(seasonForWeek(28)).toBe('summer');
    expect(seasonForWeek(40)).toBe('fall');
    expect(seasonForWeek(50)).toBe('winter');
  });
});

describe('rollWeighted', () => {
  it('returns null when all weights are zero', () => {
    expect(rollWeighted<'a' | 'b'>({ a: 0, b: 0 })).toBeNull();
  });

  it('roughly honors weighted distribution', () => {
    const counts: Record<string, number> = { a: 0, b: 0, c: 0 };
    let seed = 1;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < 10000; i++) {
      const r = rollWeighted({ a: 1, b: 3, c: 6 }, rand);
      if (r) counts[r]++;
    }
    expect(counts.c).toBeGreaterThan(counts.b);
    expect(counts.b).toBeGreaterThan(counts.a);
  });
});

describe('createInitialState', () => {
  it('starts at week 4 in winter with food cushion', () => {
    const s = createInitialState('iowa', 2);
    expect(s.week).toBe(4);
    expect(s.year).toBe(1);
    expect(s.family.foodStores).toBeGreaterThan(s.family.members * 8);
    expect(s.actionPoints).toBe(ACTION_POINTS_MAX);
    expect(s.irrigation).toBe('skip');
    expect(s.tiles).toHaveLength(36);
    // Iowa shouldn't have California crops
    expect(s.inventory.seeds.almonds).toBeUndefined();
  });
});

describe('plantTile', () => {
  it('spends 1 AP, decrements seed count, stamps the tile', () => {
    let s = createInitialState('iowa', 2);
    s = { ...s, week: 18 }; // in season for corn
    const apBefore = s.actionPoints;
    const seedBefore = s.inventory.seeds.corn ?? 0;
    s = plantTile(s, 0, 'corn');
    expect(s.tiles[0].crop).toBe('corn');
    expect(s.inventory.seeds.corn).toBe(seedBefore - 1);
    expect(s.actionPoints).toBe(apBefore - AP_COST.plant);
  });

  it('refuses planting when out of AP', () => {
    let s = createInitialState('iowa', 2);
    s = { ...s, week: 18, actionPoints: 0 };
    const after = plantTile(s, 0, 'corn');
    expect(after.tiles[0].crop).toBeNull();
    expect(after.log[0].kind).toBe('warning');
  });

  it('refuses out-of-season planting', () => {
    let s = createInitialState('iowa', 2);
    s = { ...s, week: 5 };
    const after = plantTile(s, 0, 'corn');
    expect(after.tiles[0].crop).toBeNull();
  });
});

describe('workOffFarm', () => {
  it('costs AP, pays cash, dings morale', () => {
    let s = createInitialState('iowa', 2);
    const before = { money: s.money, morale: s.family.morale, ap: s.actionPoints };
    s = workOffFarm(s);
    expect(s.money).toBeGreaterThan(before.money);
    expect(s.family.morale).toBeLessThanOrEqual(before.morale);
    expect(s.actionPoints).toBe(before.ap - AP_COST.workOffFarm);
  });
});

describe('spendFamilyTime', () => {
  it('costs AP + cash, boosts morale', () => {
    let s = createInitialState('iowa', 2);
    s = { ...s, family: { ...s.family, morale: 50 } };
    const apBefore = s.actionPoints;
    s = spendFamilyTime(s);
    expect(s.family.morale).toBeGreaterThan(50);
    expect(s.actionPoints).toBe(apBefore - AP_COST.familyTime);
  });
});

describe('fieldMaintenance', () => {
  it('improves every tile soil health', () => {
    let s = createInitialState('iowa', 2);
    const soilBefore = s.tiles[0].soilHealth;
    s = fieldMaintenance(s);
    expect(s.tiles[0].soilHealth).toBeGreaterThan(soilBefore);
  });
});

describe('selectIrrigation', () => {
  it('updates the irrigation strategy', () => {
    let s = createInitialState('iowa', 2);
    s = selectIrrigation(s, 'flood');
    expect(s.irrigation).toBe('flood');
  });
});

describe('buyFood', () => {
  it('adds (weeks × members) units and deducts $100/week', () => {
    let s = createInitialState('iowa', 2, 4);
    const m0 = s.money;
    const f0 = s.family.foodStores;
    s = buyFood(s, 2); // 2 weeks
    expect(s.family.foodStores).toBe(f0 + 2 * 4); // 2 weeks × 4 members
    expect(s.money).toBe(m0 - 200); // 2 × $100
  });
});

describe('applyEffects', () => {
  it('drops moisture on lose_moisture_all', () => {
    const s0 = createInitialState('california', 2);
    const s1 = applyEffects(s0, [{ kind: 'lose_moisture_all', amount: 20 }]);
    for (const t of s1.tiles) {
      expect(t.moisture).toBe(s0.tiles[0].moisture - 20);
    }
  });
});

describe('applyEvent', () => {
  it('increments sphereImpact + per-year severity counter and queues modal', () => {
    const s0 = createInitialState('iowa', 2);
    const drought = EVENTS.drought;
    const s1 = applyEvent(s0, drought);
    for (const sphere of drought.spheresAffected) {
      expect(s1.sphereImpact[sphere]).toBe(s0.sphereImpact[sphere] + 1);
    }
    expect(s1.eventsThisYear.major).toBe(1);
    expect(s1.pendingEvent).toBe('drought');
  });

  it('does not queue modal for normal events', () => {
    const s0 = createInitialState('iowa', 2);
    const s1 = applyEvent(s0, EVENTS.mild_week);
    expect(s1.pendingEvent).toBeNull();
  });
});

describe('endTurn', () => {
  it('advances 3 weeks when no event fires', () => {
    let s = createInitialState('iowa', 2);
    const before = s.week;
    s = endTurn(s, () => 0.99);
    expect(s.week).toBe(before + WEEKS_PER_TURN);
  });

  it('resets AP at end of turn', () => {
    let s = createInitialState('iowa', 2);
    s = { ...s, actionPoints: 1 };
    s = endTurn(s, () => 0.99);
    expect(s.actionPoints).toBe(s.actionPointsMax);
  });

  it('wraps to next year past week 52', () => {
    let s = createInitialState('iowa', 2);
    s = { ...s, week: 51 };
    s = endTurn(s, () => 0.99);
    expect(s.year).toBe(2);
    expect(s.week).toBeGreaterThanOrEqual(1);
    expect(s.week).toBeLessThanOrEqual(WEEKS_PER_TURN);
  });

  it('triggers game over when family runs out of food', () => {
    let s = createInitialState('iowa', 2);
    s = { ...s, family: { ...s.family, foodStores: 0 } };
    s = endTurn(s, () => 0.99);
    expect(s.flags.gameOver).toBe(true);
    expect(s.flags.gameOverReason).toBe('starvation');
  });
});
