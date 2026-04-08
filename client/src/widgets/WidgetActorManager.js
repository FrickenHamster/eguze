import WidgetActor from './WidgetActor.js';

export default class WidgetActorManager {
  constructor(gameWorld) {
    this.gameWorld = gameWorld;

    this.widgetActorPool = [];

    for (let i = 0; i < 10; i++) {
      const widgetActor = new WidgetActor(this, gameWorld.gridActor);

      this.widgetActorPool.push(widgetActor);
    }

    this.activeWidgetActors = [];
  }

  spawnWidget({ widget }) {
    const actor = this.widgetActorPool.pop();

    actor.spawn({ widget });

    this.activeWidgetActors.push(actor);
  }

  widgetDeactivated(widgetActor) {
    const ind = this.activeWidgetActors.indexOf(widgetActor);
    if (ind === -1) {
      console.log('deactivating nonactive widget actor');
      return;
    }

    this.activeWidgetActors.splice(ind, 1);
    this.widgetActorPool.push(widgetActor);
  }

  logicStep() {
    for (const widgetActor of this.activeWidgetActors) {
      widgetActor.logicStep();
    }
  }

  reset() {
    for (const widgetActor of this.activeWidgetActors) {
      widgetActor.reset();
      this.widgetActorPool.push(widgetActor);
    }
    this.activeWidgetActors = [];
  }
}
