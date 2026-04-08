export default class ChipBase {
  constructor(stats) {
    this.id = stats.id;
    this.name = stats.name;
    this.shortname = stats.shortname;
    if (!this.shortname) {
      this.shortname =
        this.name.length > 10 ? this.name : `${this.name.substring(0, 9)}.`;
    }

    this.type = stats.type;
    this.dim = stats.dim;
    this.bulletBaseId = stats.bulletBaseId;

    this.damage = stats.damage;
    this.hitPattern = stats.hitPattern;
    this.element = stats.element;
    this.heal = stats.heal;
    this.health = stats.health;
    this.moveDelay = stats.moveDelay;

    this.offsetX = stats.offsetX || 1;

    this.attackDuration = stats.attackDuration;
    this.attackFrame = stats.attackFrame;
    this.attackFrame2 = stats.attackFrame2;

    this.effects = stats.effects || [];
    this.tileEffects = stats.tileEffects || [];

    this.attackWidth = stats.attackWidth || 1;
    this.attackHeight = stats.attackHeight || 1;

    this.breaking = stats.breaking;

    this.stunDuration = stats.stunDuration;

    this.widgetBaseId = stats.widgetBaseId;

    this.location = stats.location;

    this.area = stats.area;
    this.tileType = stats.tileType;

    this.animationKey = stats.animationKey || 'sword';
    this.detailSpriteKey = stats.detailSpriteKey || 'question-mark-icon';

    this.codes = stats.codes || ['*', 'a', 'b', 'c', 'k', 'e', 'g'];

    this.rank = stats.rank || 0;
    this.value = 25 + this.rank * 10;

    this.toolTipText = stats.toolTipText || '';
  }
}

const chipBaseMap = {};
export const initChipBases = data => {
  for (const type of data) {
    chipBaseMap[type.id] = new ChipBase(type);
  }
};

export const getChipBase = id => {
  return chipBaseMap[id];
};

export const getRandomChipBase = () => {
  const chipBases = Object.values(chipBaseMap);
  const n = Math.floor(Math.random() * chipBases.length);
  return chipBases[n];
};
