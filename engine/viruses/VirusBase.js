export default class VirusBase {
  constructor(stats) {
    this.id = stats.id;
    this.name = stats.name;
    this.type = stats.type;
    this.aiWaitDuration = stats.aiWaitDuration;

    this.health = stats.health;
    this.element = stats.element || 'none';

    this.moveType = stats.moveType;
    this.moveDelay = stats.moveDelay || 4;

    this.windUpDuration = stats.windUpDuration || 0;
    this.attackDuration = stats.attackDuration;
    this.attackFrame = stats.attackFrame;

    this.attackDamage = stats.attackDamage;
    this.bulletBaseId = stats.bulletBaseId;
    this.hitPattern = stats.hitPattern;

    this.effects = stats.effects || [];

    this.tileEffects = stats.tileEffects;

    this.passiveBlock = stats.passiveBlock;

    this.sprite = stats.sprite;

    this.powerLevel = stats.powerLevel || 10;
  }
}

const virusBaseMap = {};
const tagViruses = {};

export const initVirusBases = data => {
  for (const type of data) {
    virusBaseMap[type.id] = new VirusBase(type);
    if (type.tags) {
      const tags = typeof type.tags === 'string' ? [type.tags] : type.tags;
      for (const tag of tags) {
        if (tagViruses[tag]) {
          tagViruses[tag].push(type.id);
        } else {
          tagViruses[tag] = [type.id];
        }
      }
    }
  }
};

export const getVirusBase = id => {
  return virusBaseMap[id];
};

export const getTagViruses = tag => tagViruses[tag];
