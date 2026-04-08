export default class BulletBase {
  constructor(stats) {
    this.id = stats.id;
    this.name = stats.name;
    this.type = stats.type;
    this.sprite = stats.sprite || 'nanachiki';

    this.speed = stats.speed;
    this.delayTime = stats.delayTime;
    this.moveDelay = stats.moveDelay;
    this.hitPattern = stats.hitPattern || 'single';
    this.constantHit = stats.constantHit;
    this.oneHit = stats.oneHit;
    this.dieAfterHit = stats.dieAfterHit;

    this.hitInstances = stats.hitInstances;
    this.instanceDelay = stats.instanceDelay;
    this.triggerDelay = stats.triggerDelay;

    this.lifeTime = stats.lifeTime;
  }
}

const bulletBaseMap = {};
export const initBulletBases = data => {
  for (const type of data) {
    bulletBaseMap[type.id] = new BulletBase(type);
  }
};

export const getBulletBase = id => {
  return bulletBaseMap[id];
};
