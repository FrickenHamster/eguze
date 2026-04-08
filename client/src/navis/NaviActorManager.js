import NaviActor from './NaviActor.js';

export default class NaviActorManager {
  constructor(gameWorld) {
    this.gameWorld = gameWorld;
    this.naviActorPool = [];
    for (let i = 0; i < 10; i++) {
      const naviActor = new NaviActor(this, gameWorld.gridActor);
      this.naviActorPool.push(naviActor);
    }
    this.activeNaviActors = [];
  }

  spawnNavi({ navi }) {
    const actor = this.naviActorPool.pop();

    actor.spawn({ navi });

    this.activeNaviActors.push(actor);

    return actor;
  }

  logicStep() {
    for (const naviActor of this.activeNaviActors) {
      naviActor.logicStep();
    }
  }

  reset() {
    for (const naviActor of this.activeNaviActors) {
      naviActor.reset();
      this.naviActorPool.push(naviActor);
    }
    this.activeNaviActors = [];
  }
}
