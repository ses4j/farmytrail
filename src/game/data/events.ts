import type { GameEvent, EventId } from '../types';

export const EVENTS: Record<EventId, GameEvent> = {
  drought: {
    id: 'drought',
    name: 'Drought',
    severity: 'major',
    category: 'disaster',
    description:
      'A big dome of high-pressure air parks over the region and pushes rain clouds away. The ground gets dry and the well-pump runs longer every day.',
    sphereExplanation: {
      atmosphere:
        'High-pressure air blocks storms. With no clouds, the sun bakes the ground harder.',
      hydrosphere: 'Soil dries out. Streams and wells run low.',
      biosphere:
        'Plants wilt and grow slowly. Helpful bugs disappear; pests stick around.',
      geosphere: 'Dry topsoil cracks. Wind starts to blow the most fertile layer away.',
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
    name: 'Flood',
    severity: 'major',
    category: 'disaster',
    description:
      'Days of heavy rain. Low fields turn into ponds and topsoil washes into the creek.',
    sphereExplanation: {
      atmosphere: 'A slow-moving rainstorm gets stuck overhead and dumps water for days.',
      hydrosphere:
        'There is more water than the ground or streams can hold. Standing water sits on fields.',
      biosphere:
        'Roots drown — they cannot breathe in waterlogged soil. Disease and fungus spread fast.',
      geosphere:
        'Running water sheets across bare fields and carries off years of built-up topsoil.',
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
      'Warm weather lets bugs multiply faster than birds and helpful insects can catch them.',
    sphereExplanation: {
      atmosphere: 'Warmer-than-normal weather speeds up insect breeding cycles.',
      biosphere:
        'Pest numbers explode. Birds and helpful bugs cannot keep up. Crop damage compounds.',
      hydrosphere:
        'Pesticides used to fight back wash into streams and harm fish.',
      geosphere:
        'Pesticide chemicals stick to soil clay and stay there long after the bugs are gone.',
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
    name: 'Bumper Harvest',
    severity: 'minor',
    category: 'bonus',
    description:
      'Everything went right. Good rain, good sun, and bees by the thousand. Your fields are heavy.',
    sphereExplanation: {
      atmosphere: 'Mild temperatures and plenty of sunshine — perfect for photosynthesis.',
      hydrosphere:
        'Rain came at the right times — enough to soak in, not enough to wash away.',
      biosphere: 'Bees and pollinators were everywhere. Pests stayed low.',
      geosphere: 'Healthy soil microbes released nutrients steadily.',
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
    name: 'Hurricane',
    severity: 'major',
    category: 'disaster',
    description:
      'A hurricane pushes inland. Wind shreds crops, rain floods low ground, and the power is out for days.',
    sphereExplanation: {
      atmosphere:
        'Warm ocean water fuels a giant spinning storm that stays strong far inland.',
      hydrosphere:
        'Storm surge and heavy rain flood fields. Wells get contaminated by runoff.',
      biosphere: 'Tree crops snap. Ground crops shred. Wildlife scatter from the forest.',
      geosphere: 'Heavy rain digs gullies into hillsides and dumps mud onto low fields.',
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
      'Arctic air slams in and heavy snow buries everything in its path.',
    sphereExplanation: {
      atmosphere:
        'The polar vortex weakens and arctic air spills south, meeting warm Gulf air and dropping heavy snow.',
      hydrosphere:
        'Water is locked up as ice. Stock tanks freeze. Nothing soaks in until the spring melt.',
      biosphere:
        'Winter wheat with thin snow cover gets cold-burned. Livestock burn extra calories just to stay warm.',
      geosphere:
        'Frozen ground cracks. The spring melt will wash that soil away if it is not covered.',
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
      'Smoke from distant wildfires settles over the valley. The sun looks orange and the air is hard to breathe.',
    sphereExplanation: {
      atmosphere:
        'Thick smoke dims the sunlight and raises ground-level ozone. Air quality drops.',
      biosphere:
        'Less light means slower crop growth. Pollinators stay in their hives. People cough.',
      hydrosphere: 'Ash drifts onto ponds and into irrigation water.',
      geosphere:
        'A little ash adds a little soil nutrient, but the smoke is the bigger problem.',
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
    name: 'Aquifer Drawdown',
    severity: 'minor',
    category: 'disaster',
    description:
      'Groundwater is being pumped faster than nature can refill it. Pumping costs climb and limits are coming.',
    sphereExplanation: {
      atmosphere: 'Years of low rain mean less water soaks down to refill the aquifer.',
      hydrosphere:
        "Groundwater that took centuries to build up is being drained in decades. Wells must be drilled deeper every year.",
      biosphere: 'Native plants and small streams that depend on shallow groundwater dry up.',
      geosphere:
        'The ground itself sinks as the water below is pumped away — sometimes by several feet.',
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
    name: 'Soil Erosion',
    severity: 'minor',
    category: 'disaster',
    description:
      'Bare ground after tillage plus a couple of windy weeks. Topsoil is rolling toward the road ditch.',
    sphereExplanation: {
      atmosphere:
        'Wind sweeps across bare fields and lifts the lightest, richest soil particles into the air.',
      geosphere:
        'The topsoil layer thins. What is lost took centuries to build and does not come back.',
      hydrosphere:
        'When rain comes, more soil washes into streams, muddying the water and burying fish habitat.',
      biosphere:
        'Worms, fungi, and microbes that lived in the topsoil get carried off with it.',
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
      'Heavy rain right after fertilizing. Most of the nitrogen is now on its way to the river instead of your crop.',
    sphereExplanation: {
      atmosphere:
        'Some nitrogen escapes as nitrous oxide — a greenhouse gas about 270× as strong as CO₂.',
      hydrosphere:
        "Dissolved nitrogen flows into streams and feeds runaway algae blooms — the cause of 'dead zones' like the one in the Gulf of Mexico.",
      biosphere:
        'Those algae blooms suffocate fish and other water life. Your crop barely got any of the fertilizer.',
      geosphere:
        'Extra nitrogen acidifies the soil over time and disrupts the natural microbe balance.',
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
    description: 'Steady weather, steady work. Your fields had a good week.',
    sphereExplanation: {
      atmosphere: 'Comfortable temperatures and normal weather.',
      hydrosphere: 'Just enough rain. Soil moisture stays in a healthy range.',
      biosphere: 'Crops are growing on schedule. No major pest pressure.',
      geosphere: 'Roots slowly improve the soil structure as they grow.',
    },
    spheresAffected: ['biosphere'],
    effects: [{ kind: 'soil_health_gain', amount: 1 }],
  },
};
