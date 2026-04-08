export const SHOP_ITEM_BASES = [
  {
    id: 0,
    name: 'Famichiki',
    price: 20,
    effects: [
      {
        type: 'heal',
        amount: 50,
      },
    ],
    spriteKey: 'nanachiki',
  },
  {
    id: 1,
    name: 'Yakitori',
    price: 25,
    effects: [
      {
        type: 'heal',
        amount: 60,
      },
    ],
    spriteKey: 'yakitori-icon',
  },
  {
    id: 2,
    name: 'Texas Roadhouse Roll',
    price: 0,
    effects: [
      {
        type: 'heal',
        amount: 10,
      },
    ],
    description: 'Free Dinner roll, heal 10',
    spriteKey: 'rolls-icon',
  },
  {
    id: 100,
    name: 'PSA Dagger',
    price: 25,
    effects: [
      {
        type: 'buff',
        buffType: 'busterPower',
        amount: 1,
        combatLimit: 2,
      },
    ],
    description: 'Gain 1 buster power for 2 fights',
    spriteKey: 'buster+-icon',
  },
  {
    id: 110,
    name: 'Sarms',
    price: 25,
    effects: [
      {
        type: 'buff',
        buffType: 'maxHealth',
        amount: 100,
        combatLimit: 2,
      },
    ],
    description: 'Gain 100 max health for 2 fights',
    spriteKey: 'buster+-icon',
  },
  /*{
    id: 100,
    name: 'PowerZ+',
    price: 100,
    effects: [
      {
        type: 'permBusterPower',
        amount: 1,
      },
    ],
    weight: 25,
    rank: 20,
    description: 'Gain 1 buster power',
    spriteKey: 'buster+-icon',
  },
  {
    id: 101,
    name: 'Power Bulk Max',
    price: 100,
    effects: [
      {
        type: 'permMaxHealth',
        amount: 20,
      },
    ],
    weight: 25,
    rank: 20,
    description: 'Get yoked. Gain 20 max health',
    spriteKey: 'dymatize-icon',
  },*/
  {
    id: 200,
    name: 'BattleChip',
    price: 100,
    type: 'chip',
    weight: 25,
    rank: 20,
  },
  {
    id: 300,
    name: 'Equipment',
    price: 100,
    type: 'equip',
    weight: 25,
    rank: 20,
  },
  {
    id: 301,
    name: 'Chip Pack',
    price: 100,
    type: 'chipPack',
    weight: 25,
    rank: 20,
  },
  {
    id: 111,
    name: 'Energy Drink',
    price: 30,
    effects: [
      {
        type: 'buff',
        buffType: 'speed',
        amount: 1,
        combatLimit: 3,
      },
    ],
    description: 'Gain 1 speed for 3 fights',
    spriteKey: 'buster+-icon',
  },
];
