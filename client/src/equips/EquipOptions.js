export const EQUIP_BASES = [
  {
    id: 0,
    name: 'Super Buster',
    attach: 'weapon',
    effects: [
      {
        type: 'busterPower',
        amount: 1,
      },
    ],
    powerLevel: 25,
  },
  {
    id: 1,
    name: 'Sugoi Gun',
    attach: 'weapon',
    effects: [
      {
        type: 'busterPower',
        amount: 2,
      },
      {
        type: 'chargeBaseTime',
        amount: 30,
      },
    ],
    powerLevel: 45,
  },
  {
    id: 2,
    name: 'BubbleBlaster',
    attach: 'weapon',
    effects: [
      {
        type: 'busterPower',
        amount: 2,
      },
      {
        type: 'chargeType',
        chargeType: 'bubble',
        damage: 30,
      },
    ],
    powerLevel: 60,
  },
  {
    id: 10,
    name: 'Flame Bobo Gun',
    attach: 'weapon',
    effects: [
      {
        type: 'busterPower',
        amount: 2,
      },
      {
        type: 'chargeType',
        chargeType: 'flamethrower',
        damage: 30,
      },
    ],
    description: 'Charge shot shoots a flamethrower',
    powerLevel: 65,
  },
  {
    id: 20,
    attach: 'weapon',
    name: 'Taser',
    effects: [
      {
        type: 'busterPower',
        amount: 2,
      },
      {
        type: 'chargeType',
        chargeType: 'zapRing',
        damage: 10,
      },
      {
        type: 'chargeBaseTime',
        amount: 25,
      },
    ],
    description: 'Charge shot shoots a stun shot',
    powerLevel: 55,
  },
  {
    id: 30,
    attach: 'weapon',
    name: 'Machinegun',
    effects: [
      {
        type: 'busterPower',
        amount: 1,
      },
      {
        type: 'chargeType',
        chargeType: 'minigun',
        damage: 3,
      },
      {
        type: 'chargeBaseTime',
        amount: 30,
      },
    ],
    description: 'Charge shot shoots a minigun',
    powerLevel: 40,
  },
  {
    id: 40,
    attach: 'weapon',
    name: 'Tornado Gun',
    effects: [
      {
        type: 'busterPower',
        amount: 1,
      },
      {
        type: 'chargeType',
        chargeType: 'tornado',
        damage: 3,
      },
      {
        type: 'chargeBaseTime',
        amount: 30,
      },
    ],
    description: 'Charge shot shoots a tornado',
    powerLevel: 45,
  },
  {
    id: 50,
    attach: 'weapon',
    name: 'Laser Gun',
    effects: [
      {
        type: 'busterPower',
        amount: 1,
      },
      {
        type: 'chargeType',
        chargeType: 'laser',
        damage: 20,
      },
      {
        type: 'chargeBaseTime',
        amount: 30,
      },
    ],
    description: 'Shoot a laser that pierces row',
    powerLevel: 70,
  },
  {
    id: 69,
    name: 'Bayonet',
    attach: 'weapon',
    effects: [
      {
        type: 'busterPower',
        amount: 1,
      },
      {
        type: 'chargeType',
        chargeType: 'sword',
        damage: 60,
      },
    ],
    description: 'Charge shot activates sword attack',
    powerLevel: 85,
  },
  {
    id: 73,
    name: 'Lightning Rod',
    attach: 'weapon',
    effects: [
      {
        type: 'busterPower',
        amount: 2,
      },
      {
        type: 'chargeType',
        chargeType: 'zapRing',
        damage: 35,
      },
      {
        type: 'chargeBaseTime',
        amount: 30,
      },
    ],
    description: 'Shoots powerful lightning bolts',
    powerLevel: 80,
  },
  {
    id: 74,
    name: 'Wind Blaster',
    attach: 'weapon',
    effects: [
      {
        type: 'busterPower',
        amount: 1,
      },
      {
        type: 'chargeType',
        chargeType: 'tornado',
        damage: 15,
      },
      {
        type: 'chargeBaseTime',
        amount: 25,
      },
    ],
    description: 'Creates powerful wind currents',
    powerLevel: 50,
  },
  {
    id: 100,
    name: 'Daniel Defense SBR',
    attach: 'weapon',
    effects: [
      {
        type: 'busterPower',
        amount: 4,
      },
      {
        type: 'chargeBaseTime',
        amount: 45,
      },
    ],
    description: 'Charge shot shoots a flamethrower',
    powerLevel: 90,
  },
  {
    id: 1000,
    name: 'Trash Bag',
    attach: 'body',
    effects: [
      {
        type: 'maxHealth',
        amount: 50,
      },
    ],
    powerLevel: 20,
  },
  {
    id: 1001,
    name: 'Sugoi Armor',
    attach: 'body',
    effects: [
      {
        type: 'maxHealth',
        amount: 200,
      },
    ],
    powerLevel: 60,
  },
  {
    id: 1100,
    name: 'Fursuit',
    attach: 'body',
    effects: [
      {
        type: 'maxHealth',
        amount: 500,
      },
    ],
    powerLevel: 120,
  },
  {
    id: 1101,
    name: 'Gimp Suit',
    attach: 'body',
    effects: [
      {
        type: 'maxHealth',
        amount: 120,
      },
      {
        type: 'buff',
        buffType: 'stunBlock',
      },
    ],
    powerLevel: 85,
  },
  {
    id: 1104,
    name: 'Heavy Armor',
    attach: 'body',
    effects: [
      {
        type: 'maxHealth',
        amount: 300,
      },
      {
        type: 'buff',
        buffType: 'stunBlock',
      },
    ],
    description: 'Heavy protective armor with stun resistance',
    powerLevel: 95,
  },
  {
    id: 1105,
    name: 'Light Armor',
    attach: 'body',
    effects: [
      {
        type: 'maxHealth',
        amount: 150,
      },
    ],
    description: 'Lightweight protective armor',
    powerLevel: 40,
  },
  {
    id: 2000,
    name: 'New Kicks',
    attach: 'feet',
    effects: [
      {
        type: 'moveSpeed',
        amount: 3,
      },
    ],
    powerLevel: 30,
  },
  {
    id: 2001,
    name: 'Float Shoes',
    attach: 'feet',
    effects: [
      {
        type: 'buff',
        buffType: 'float',
      },
      {
        type: 'moveSpeed',
        amount: 1,
      },
    ],
    powerLevel: 65,
  },
  {
    id: 2002,
    name: 'Converse All Stars',
    attach: 'feet',
    effects: [
      {
        type: 'moveSpeed',
        amount: 5,
      },
    ],
    powerLevel: 45,
  },
  {
    id: 2005,
    name: 'Air Shoes',
    attach: 'feet',
    effects: [
      {
        type: 'moveSpeed',
        amount: 3,
      },
      {
        type: 'buff',
        buffType: 'float',
      },
    ],
    description: 'Lightweight shoes that let you float',
    powerLevel: 70,
  },
  {
    id: 2006,
    name: 'Speed Runners',
    attach: 'feet',
    effects: [
      {
        type: 'moveSpeed',
        amount: 4,
      },
    ],
    description: 'Fast running shoes',
    powerLevel: 40,
  },
  {
    id: 3000,
    name: 'Bobo charm',
    attach: 'charm',
    effects: [
      {
        type: 'buff',
        buffType: 'undershirt',
      },
    ],
    powerLevel: 35,
  },
  {
    id: 3010,
    name: 'Stem Cells',
    attach: 'charm',
    effects: [
      {
        type: 'buff',
        buffType: 'regen',
        amount: 1,
      },
    ],
    powerLevel: 45,
  },
  {
    id: 3011,
    name: 'Stem Cells++',
    attach: 'charm',
    effects: [
      {
        type: 'buff',
        buffType: 'regen',
        amount: 2,
      },
    ],
    powerLevel: 75,
  },
  {
    id: 3020,
    name: 'Daedalus',
    attach: 'charm',
    effects: [
      {
        type: 'buff',
        buffType: 'crit',
        amount: 25,
      },
    ],
    powerLevel: 85,
  },
  {
    id: 3030,
    name: 'DDR5 Memory',
    attach: 'charm',
    effects: [
      {
        type: 'handSize',
        amount: 1,
      },
    ],
    powerLevel: 60,
  },
  {
    id: 3033,
    name: 'Memory Card',
    attach: 'charm',
    effects: [
      {
        type: 'handSize',
        amount: 1,
      },
      {
        type: 'buff',
        buffType: 'crit',
        amount: 15,
      },
    ],
    description: 'Improves hand size and critical hits',
    powerLevel: 90,
  },
  {
    id: 3034,
    name: 'Healing Charm',
    attach: 'charm',
    effects: [
      {
        type: 'buff',
        buffType: 'regen',
        amount: 2,
      },
    ],
    description: 'Provides constant healing',
    powerLevel: 70,
  },
  {
    id: 4000,
    name: 'Tard Helmet',
    attach: 'head',
    effects: [
      {
        type: 'maxHealth',
        amount: 50,
      },
    ],
    powerLevel: 25,
  },
  {
    id: 4005,
    name: 'Tactical Helmet',
    attach: 'head',
    effects: [
      {
        type: 'maxHealth',
        amount: 75,
      },
      {
        type: 'buff',
        buffType: 'crit',
        amount: 15,
      },
      {
        type: 'moveSpeed',
        amount: 1,
      },
    ],
    description: 'Lightweight helmet that improves combat awareness',
    powerLevel: 80,
  },
  {
    id: 4010,
    name: 'MAGA Cap',
    attach: 'head',
    effects: [
      {
        type: 'maxHealth',
        amount: 200,
      },
    ],
    powerLevel: 85,
  },
  {
    id: 4025,
    name: 'Combat Helmet',
    attach: 'head',
    effects: [
      {
        type: 'maxHealth',
        amount: 100,
      },
      {
        type: 'buff',
        buffType: 'crit',
        amount: 15,
      },
      {
        type: 'moveSpeed',
        amount: 1,
      },
    ],
    description: 'Tactical helmet with combat enhancement',
    powerLevel: 85,
  },
  {
    id: 4030,
    name: 'Memory Helmet',
    attach: 'head',
    effects: [
      {
        type: 'handSize',
        amount: 1,
      },
      {
        type: 'maxHealth',
        amount: 75,
      },
    ],
    description: 'Helmet that improves memory and health',
    powerLevel: 75,
  },
];
