import VirusActor from './VirusActor.js';

export default class VirusActorManager {
  constructor(gameWorld) {
    this.gameWorld = gameWorld;
    this.virusActorPool = [];
    for (let i = 0; i < 10; i++) {
      const virusActor = new VirusActor(this, gameWorld.gridActor);
      this.virusActorPool.push(virusActor);
    }
    this.activeVirusActors = [];
  }

  spawnVirus({ virus }) {
    const actor = this.virusActorPool.pop();

    actor.spawn({ virus });

    this.activeVirusActors.push(actor);

    return actor;
  }

  logicStep() {
    for (const virusActor of this.activeVirusActors) {
      virusActor.logicStep();
    }
  }

  reset() {
    for (const virusActor of this.activeVirusActors) {
      virusActor.reset();
      this.virusActorPool.push(virusActor);
    }
    this.activeVirusActors = [];
  }
}
