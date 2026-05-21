import type { Location, LocationId } from '../types';

export const LOCATIONS: Record<LocationId, Location> = {
  iowa: {
    id: 'iowa',
    name: 'Iowa',
    flavor:
      'Rich black prairie loam in the Corn Belt. Cold winters, humid summers, thunderstorms in spring, and the constant temptation to plant fence-row to fence-row.',
    startingMoney: 2500,
    startingFood: 64,
    soil: {
      type: 'loam',
      baselineFertility: 80,
      erosionSusceptibility: 35,
    },
    baselineRainBySeason: {
      spring: 22,
      summer: 18,
      fall: 14,
      winter: 8,
    },
    availableCrops: ['corn', 'soybeans', 'winter_wheat', 'hay', 'sweet_corn'],
    eventWeights: {
      blizzard: 3,
      flood: 2,
      soil_erosion: 2.5,
      nitrogen_runoff: 2,
      drought: 1,
      pest_outbreak: 1,
      bumper_harvest: 1,
      hurricane: 0,
      wildfire_smoke: 0,
      aquifer_drawdown: 0,
      mild_week: 2,
    },
  },

  california: {
    id: 'california',
    name: 'California (Central Valley)',
    flavor:
      'Long dry summers, mild wet winters, and irrigation everywhere. Sandy-loam soils, brutal heat, and water bills that can sink a farm overnight.',
    startingMoney: 3200,
    startingFood: 56,
    soil: {
      type: 'sandy-loam',
      baselineFertility: 65,
      erosionSusceptibility: 25,
    },
    baselineRainBySeason: {
      spring: 10,
      summer: 2,
      fall: 8,
      winter: 18,
    },
    availableCrops: ['tomatoes', 'almonds', 'strawberries', 'lettuce', 'grapes'],
    eventWeights: {
      drought: 3.5,
      wildfire_smoke: 2.5,
      aquifer_drawdown: 3,
      pest_outbreak: 1.5,
      bumper_harvest: 1,
      flood: 0.5,
      blizzard: 0,
      hurricane: 0,
      soil_erosion: 0.5,
      nitrogen_runoff: 1.5,
      mild_week: 2,
    },
  },

  georgia: {
    id: 'georgia',
    name: 'Georgia',
    flavor:
      'Red clay, long hot humid summers, mild winters. Hurricane season looms in late summer, and afternoon thunderstorms are a near-daily fact of life.',
    startingMoney: 2400,
    startingFood: 60,
    soil: {
      type: 'clay',
      baselineFertility: 55,
      erosionSusceptibility: 45,
    },
    baselineRainBySeason: {
      spring: 20,
      summer: 22,
      fall: 16,
      winter: 14,
    },
    availableCrops: ['peanuts', 'cotton', 'peaches', 'sweet_potatoes', 'collards'],
    eventWeights: {
      hurricane: 3,
      flood: 2,
      pest_outbreak: 2,
      soil_erosion: 2,
      nitrogen_runoff: 1.5,
      drought: 1.5,
      bumper_harvest: 1,
      blizzard: 0,
      wildfire_smoke: 0.3,
      aquifer_drawdown: 0.5,
      mild_week: 2,
    },
  },
};
