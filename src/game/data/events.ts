import type { GameEvent, EventId } from '../types';

export const EVENTS: Record<EventId, GameEvent> = {
  drought: {
    id: 'drought',
    name: 'Drought Week',
    severity: 'major',
    category: 'disaster',
    description:
      'A stubborn high-pressure system parks over the region. Rain skips you again. The dirt cracks underfoot and the well-pump runs longer every day.',
    sphereExplanation: {
      atmosphere:
        'A blocking high-pressure ridge keeps storm tracks far to the north. No clouds means more sunlight heats the surface, which reinforces the dome.',
      hydrosphere:
        'Soil moisture and shallow groundwater drop. Streams shrink. The water table you rely on for irrigation falls.',
      biosphere:
        'Crops wilt and slow their growth. Beneficial insects struggle; opportunistic pests do not. Pasture grass goes dormant.',
      geosphere:
        'Topsoil dries to powder. Cracks open. Without root and moisture binding, wind starts to peel away the most fertile layer.',
    },
    spheresAffected: ['atmosphere', 'hydrosphere', 'biosphere', 'geosphere'],
    effects: [
      { kind: 'lose_moisture_all', amount: 22 },
      { kind: 'soil_health_loss', amount: 3 },
      { kind: 'yield_penalty', amount: 1 },
    ],
  },

  flood: {
    id: 'flood',
    name: 'Flood After Heavy Rain',
    severity: 'major',
    category: 'disaster',
    description:
      'A stalled front dumps days of rain on already-saturated ground. Ditches overflow, low spots become ponds, and the topsoil pours into the creek.',
    sphereExplanation: {
      atmosphere:
        'A slow-moving front parks overhead and wrings out moisture from a warm, humid air mass.',
      hydrosphere:
        'Drainage overwhelms creeks. Standing water suffocates roots and washes fertilizer downstream toward larger watersheds.',
      biosphere:
        'Roots drown without oxygen. Fungal pathogens thrive in saturated soil. Earthworms surface and die on hot pavement.',
      geosphere:
        'Sheet erosion strips topsoil off bare fields. Years of nutrient build-up leave with the runoff in a single weekend.',
    },
    spheresAffected: ['atmosphere', 'hydrosphere', 'biosphere', 'geosphere'],
    effects: [
      { kind: 'gain_moisture_all', amount: 35 },
      { kind: 'damage_crops', amount: 25 },
      { kind: 'soil_health_loss', amount: 6 },
    ],
  },

  pest_outbreak: {
    id: 'pest_outbreak',
    name: 'Pest Outbreak',
    severity: 'minor',
    category: 'disaster',
    description:
      'Warm nights and lush growth give insects exactly what they want. They find your field and bring friends.',
    sphereExplanation: {
      atmosphere:
        'Warmer-than-normal nights let insect populations cycle through more generations than the historical average.',
      biosphere:
        'Pest numbers explode while their natural predators — birds, beneficial insects — lag behind. Crop damage compounds.',
      hydrosphere:
        'If you spray, pesticide residue runs off into streams and contaminates aquatic life downstream.',
      geosphere:
        'Pesticide molecules bind to clay particles in the soil and persist long after the insects are gone.',
    },
    spheresAffected: ['biosphere', 'atmosphere', 'hydrosphere', 'geosphere'],
    effects: [
      { kind: 'damage_crops', amount: 18 },
      { kind: 'yield_penalty', amount: 1 },
      { kind: 'morale_delta', amount: -5 },
    ],
  },

  bumper_harvest: {
    id: 'bumper_harvest',
    name: 'Bumper Harvest Conditions',
    severity: 'minor',
    category: 'bonus',
    description:
      'Everything lines up. The right rain at the right time, mild nights, and the bees show up by the thousands. Your fields are heavy.',
    sphereExplanation: {
      atmosphere:
        'Mild temperatures and adequate sunlight keep photosynthesis humming without heat-stress.',
      hydrosphere:
        'Rain comes in well-spaced, gentle storms — enough soaking, not too much runoff.',
      biosphere:
        'Pollinators are abundant and pest pressure is low; beneficial insects keep aphids and worms in check.',
      geosphere:
        'Soil microbes flourish in moist warm conditions, releasing nutrients steadily into the root zone.',
    },
    spheresAffected: ['biosphere', 'atmosphere', 'hydrosphere', 'geosphere'],
    effects: [
      { kind: 'yield_bonus', amount: 2 },
      { kind: 'soil_health_gain', amount: 3 },
      { kind: 'morale_delta', amount: 8 },
    ],
  },

  hurricane: {
    id: 'hurricane',
    name: 'Hurricane Strike',
    severity: 'major',
    category: 'disaster',
    description:
      'A late-summer hurricane pushes inland. Wind shreds standing crops, rain floods low ground, and the power is out for days.',
    sphereExplanation: {
      atmosphere:
        'Warm ocean water fuels a tropical cyclone that holds together far inland, delivering hurricane-force wind and torrential rain.',
      hydrosphere:
        'Storm surge and freshwater flooding inundate fields. Salt intrusion in some areas. Wells contaminated by runoff.',
      biosphere:
        'Tree crops snap. Ground crops shred. Wildlife displaced from forests scatter into farmland.',
      geosphere:
        'Massive sheet erosion. Heavy rains gully out hillsides and bury low fields in transported soil.',
    },
    spheresAffected: ['atmosphere', 'hydrosphere', 'biosphere', 'geosphere'],
    validLocations: ['georgia'],
    validSeasons: ['summer', 'fall'],
    effects: [
      { kind: 'destroy_crops', amount: 50 },
      { kind: 'soil_health_loss', amount: 10 },
      { kind: 'money_delta', amount: -300 },
      { kind: 'morale_delta', amount: -12 },
    ],
  },

  blizzard: {
    id: 'blizzard',
    name: 'Blizzard',
    severity: 'major',
    category: 'disaster',
    description:
      'A polar vortex dives south. Twenty inches of snow, then a hard freeze. The greenhouse heater struggles and the winter wheat is buried.',
    sphereExplanation: {
      atmosphere:
        'A buckle in the jet stream lets arctic air spill far south, colliding with Gulf moisture to produce heavy snow.',
      hydrosphere:
        'Water is locked up as snow and ice; nothing infiltrates until spring melt. Stock tanks freeze solid.',
      biosphere:
        'Winter wheat with poor snow cover gets cold-burnt. Livestock burn extra calories just to stay warm.',
      geosphere:
        'Frost heaving fractures the upper soil. Spring melt will erode it if cover crops are not in place.',
    },
    spheresAffected: ['atmosphere', 'hydrosphere', 'biosphere'],
    validLocations: ['iowa'],
    validSeasons: ['winter'],
    effects: [
      { kind: 'damage_crops', amount: 15 },
      { kind: 'money_delta', amount: -200 },
      { kind: 'morale_delta', amount: -6 },
    ],
  },

  wildfire_smoke: {
    id: 'wildfire_smoke',
    name: 'Wildfire Smoke',
    severity: 'minor',
    category: 'disaster',
    description:
      'Smoke from distant wildfires settles in the valley. The sun is orange at noon. Outdoor work is rough and the crops photosynthesize less.',
    sphereExplanation: {
      atmosphere:
        'Soot and aerosols scatter sunlight, dropping the energy reaching plant leaves and degrading air quality dangerously.',
      biosphere:
        'Reduced photosynthesis slows crop growth. Pollinators stay in their hives. Workers cope with respiratory stress.',
      hydrosphere:
        'Ash settles into surface water. Some of it ends up in your irrigation pond.',
      geosphere:
        'Ash deposition raises soil pH and adds minor nutrients, but mostly the impact is the smoke itself.',
    },
    spheresAffected: ['atmosphere', 'biosphere'],
    validLocations: ['california'],
    validSeasons: ['summer', 'fall'],
    effects: [
      { kind: 'yield_penalty', amount: 1 },
      { kind: 'morale_delta', amount: -7 },
    ],
  },

  aquifer_drawdown: {
    id: 'aquifer_drawdown',
    name: 'Aquifer Drawdown Notice',
    severity: 'minor',
    category: 'disaster',
    description:
      'The water district sends a letter: groundwater levels are falling faster than they can recharge. Pumping costs climb and limits are coming.',
    sphereExplanation: {
      atmosphere:
        'Multi-year low precipitation reduces the recharge that would refill the aquifer naturally.',
      hydrosphere:
        'Groundwater that took centuries to accumulate is being withdrawn in decades. Wells must be drilled deeper each year.',
      biosphere:
        'Native plants and riparian ecosystems that depend on shallow groundwater are stressed or dying.',
      geosphere:
        'Land surface subsides as the aquifer empties. The ground itself sinks measurably in heavily-pumped areas.',
    },
    spheresAffected: ['hydrosphere', 'geosphere'],
    validLocations: ['california'],
    effects: [
      { kind: 'money_delta', amount: -250 },
      { kind: 'lose_moisture_all', amount: 8 },
    ],
  },

  soil_erosion: {
    id: 'soil_erosion',
    name: 'Soil Erosion Event',
    severity: 'minor',
    category: 'disaster',
    description:
      'Bare ground after tillage plus a couple windy weeks: the topsoil is rolling toward the road ditch. Years of organic matter, lost.',
    sphereExplanation: {
      atmosphere:
        'Strong wind across exposed fields lifts the lightest, most-nutrient-rich soil particles into the air.',
      geosphere:
        'The plowed topsoil layer thins. What is lost took centuries to build from weathered rock and decomposed plants.',
      hydrosphere:
        'When the next rain comes, the remaining particles wash into streams, clouding water and burying gravel-bed habitat.',
      biosphere:
        'Soil microbes, fungi, and earthworms living in the topsoil are stripped away with it. Future fertility drops.',
    },
    spheresAffected: ['geosphere', 'atmosphere', 'hydrosphere', 'biosphere'],
    effects: [
      { kind: 'soil_health_loss', amount: 9 },
      { kind: 'yield_penalty', amount: 1 },
    ],
  },

  nitrogen_runoff: {
    id: 'nitrogen_runoff',
    name: 'Nitrogen Runoff',
    severity: 'minor',
    category: 'disaster',
    description:
      'A heavy rain right after fertilizer application: most of the nitrogen is now on its way to the river instead of your crop.',
    sphereExplanation: {
      atmosphere:
        'Some nitrogen volatilizes as nitrous oxide — a potent greenhouse gas about 300× as warming as CO₂.',
      hydrosphere:
        'Dissolved nitrate runs off fields and feeds algal blooms downstream — a major contributor to dead zones like the Gulf hypoxic zone.',
      biosphere:
        'Algal blooms suffocate fish; downstream ecosystems collapse. Your own crop, which the fertilizer was for, sees little of it.',
      geosphere:
        'Nitrogen acidifies soils over time and disrupts the natural microbial balance that cycles nutrients.',
    },
    spheresAffected: ['hydrosphere', 'biosphere', 'atmosphere', 'geosphere'],
    effects: [
      { kind: 'soil_health_loss', amount: 3 },
      { kind: 'money_delta', amount: -150 },
      { kind: 'yield_penalty', amount: 1 },
    ],
  },

  mild_week: {
    id: 'mild_week',
    name: 'Quiet, Mild Week',
    severity: 'minor',
    category: 'normal',
    description:
      'Nothing dramatic. Steady weather, steady work. Your fields had a good week.',
    sphereExplanation: {
      atmosphere: 'Stable mid-latitude pattern; comfortable temperatures.',
      hydrosphere: 'Normal precipitation; soil moisture in a healthy range.',
      biosphere: 'Crops growing on schedule; no significant pest pressure.',
      geosphere: 'Root growth slowly improves soil structure.',
    },
    spheresAffected: ['biosphere'],
    effects: [{ kind: 'soil_health_gain', amount: 1 }],
  },
};
