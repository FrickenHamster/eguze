import { Bullet } from './Bullet.js';
import { getBulletBase } from './BulletBase.js';

export default class BulletManager {
  constructor(bnEngine, config) {
    this.config = config;
    this.bnEngine = bnEngine;
    this.bulletPool = [];
    this.bulletMap = [];

    for (let i = 0; i < 64; i++) {
      const bullet = new Bullet(this, i, bnEngine.grid);
      this.bulletPool.push(bullet);
      this.bulletMap[i] = bullet;
    }
    this.activeBullets = [];

    this.actorQueue = [];
  }

  spawnBullet(props) {
    const { bulletBaseId, gridX, gridY } = props;

    const bullet = this.bulletPool.pop();
    if (!bullet) return;

    const bulletBase = getBulletBase(bulletBaseId);

    if (bulletBase.type === 'snare') {
      const existingSnare = this.activeBullets.find(
        b =>
          b.bulletBase.type === 'snare' &&
          b.gridX === gridX &&
          b.gridY === gridY,
      );
      if (existingSnare) existingSnare.deactivate();
    }

    bullet.spawn(props);

    this.activeBullets.push(bullet);
    this.bnEngine.spawnQueue.push({
      type: 'bullet',
      bullet,
    });

    return bullet;
  }

  deactivateBullet(bulletId) {
    const bullet = this.bulletMap[bulletId];
    if (!bullet.active) {
      console.log('deactivating inactive bullet');
      return;
    }
    bullet.deactivate();
  }

  bulletDeactivated(bullet) {
    const ind = this.activeBullets.indexOf(bullet);
    if (ind === -1) {
      console.log('deactivating nonactive bullet');
      return;
    }

    this.activeBullets.splice(ind, 1);
    this.bulletPool.push(bullet);
  }

  logicStep() {
    for (const bullet of this.activeBullets) {
      bullet.logicStep();
    }
  }

  reset() {
    for (const bullet of this.activeBullets) {
      bullet.reset();
    }
    this.activeBullets = [];
    this.bulletPool = Object.values(this.bulletMap);
  }
}
