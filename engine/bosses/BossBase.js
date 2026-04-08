import { BOSS_BASES } from './BossOptions.js';

export default class BossBase {
  constructor(stats) {
    this.id = stats.id;
    this.name = stats.name;
    this.sprite = stats.sprite ?? 'bunny';

    this.type = stats.type;
    this.moveSet = stats.moveSet || 0;
    this.aiWaitDuration = stats.aiWaitDuration || 15;
    this.aiMoveCount = stats.aiMoveCount === undefined ? 5 : stats.aiMoveCount;
    this.damageMod = stats.damageMod || 1;

    this.health = stats.health || 500;

    this.element = stats.element ?? 'none';

    this.powerLevel = stats.powerLevel || 25;
  }
}

const bossBaseMap = {};
export const initBossBases = data => {
  for (const type of data) {
    bossBaseMap[type.id] = new BossBase(type);
  }
};

export const getBossBase = id => {
  return bossBaseMap[id];
};

export const getRandomBossBase = () => {
  const bossBases = Object.values(bossBaseMap);
  const n = Math.floor(Math.random() * bossBases.length);
  return bossBases[n];
};

export const getBossOptions = (minPL, maxPL) => {
  return Object.values(bossBaseMap)
    .filter(b => b.powerLevel >= minPL && b.powerLevel <= maxPL)
    .map(b => ({
      value: b.id,
      weight: 10,
    }));
};

initBossBases(BOSS_BASES);
