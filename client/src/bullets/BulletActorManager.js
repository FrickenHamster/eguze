import BulletActor from './BulletActor.js';

export default class BulletActorManager {
  constructor(gameWorld) {
    this.gameWorld = gameWorld;
    this.bulletActorPool = [];
    for (let i = 0; i < 100; i++) {
      const bulletActor = new BulletActor(this, gameWorld.gridActor);
      this.bulletActorPool.push(bulletActor);
    }
    this.activeBulletActors = [];
  }

  spawnBullet({ bullet }) {
    const actor = this.bulletActorPool.pop();
    actor.spawn({ bullet });

    this.activeBulletActors.push(actor);

    return actor;
  }

  bulletDeactivated(bulletActor) {
    const ind = this.activeBulletActors.indexOf(bulletActor);
    if (ind === -1) {
      console.log('deactivating nonactive bullet actor');
      return;
    }

    this.activeBulletActors.splice(ind, 1);
    this.bulletActorPool.push(bulletActor);
  }

  logicStep() {
    for (const bulletActor of this.activeBulletActors) {
      bulletActor.logicStep();
    }
  }

  reset() {
    for (const bulletActor of this.activeBulletActors) {
      bulletActor.reset();
      this.bulletActorPool.push(bulletActor);
    }
    this.activeBulletActors = [];
  }
}
