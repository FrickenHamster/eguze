import { EQUIP_BASES } from './EquipOptions.js';

export default class EquipBase {
  constructor(stats) {
    this.id = stats.id;
    this.name = stats.name;
    this.type = stats.type;
    this.attach = stats.attach;

    this.effects = stats.effects || [];

    this.sprite = stats.sprite;
    this.description = stats.description;

    this.powerLevel = stats.powerLevel || 50;
  }
}

const equipBaseMap = {};
export const initEquipBases = data => {
  for (const type of data) {
    equipBaseMap[type.id] = new EquipBase(type);
  }
};

export const getEquipBase = id => {
  return equipBaseMap[id];
};

export const getRandomEquipBase = () => {
  const equipBases = Object.values(equipBaseMap);
  const n = Math.floor(Math.random() * equipBases.length);
  return equipBases[n];
};

export const getEquipBaseOptions = ({ pl, variance }) => {
  const spread = 100;

  return (
    Object.values(equipBaseMap)
      // .filter(b => b.powerLevel > minPL && b.powerLevel < maxPL)
      .map(b => {
        const weight =
          100 +
          variance *
            Math.max(0, (spread - Math.abs(pl - b.powerLevel)) / spread);

        return {
          value: b.id,
          weight,
        };
      })
  );
};

initEquipBases(EQUIP_BASES);
