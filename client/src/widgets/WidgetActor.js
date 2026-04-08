import { Assets, Container, Sprite } from 'pixi.js';
import { TILE_HEIGHT, TILE_WIDTH } from '#config/gridConstants';

export default class WidgetActor {
  constructor(manager, gridActor) {
    this.manager = manager;
    this.gridActor = gridActor;

    this.container = new Container();

    this.sprite = new Sprite();
    this.sprite.anchor.set(0.5, 1);
    this.container.addChild(this.sprite);

    this.container.visible = false;
  }

  spawn({ widget }) {
    this.widget = widget;

    const ss = Assets.get(widget.widgetBase.sprite);

    this.sprite.texture = ss;

    this.container.visible = true;
    this.gridActor.updateActorContainer(this.container, widget.gridY);

    this.updateSprite();
  }

  updateSprite() {
    const gridWidth = TILE_WIDTH * 6;
    const x =
      this.manager.gameWorld.selfTeam === 0
        ? this.widget.posX
        : gridWidth - this.widget.posX;
    this.container.position.set(x, this.widget.posY + 15);
  }

  logicStep() {
    let actorEvent = this.widget.actorEventQueue.shift();
    while (actorEvent) {
      switch (actorEvent.type) {
        case 'wallDie':
          this.sprite.alpha = 0.5;
          break;
        case 'revive':
          this.sprite.alpha = 1;
          break;
      }
      actorEvent = this.widget.actorEventQueue.shift();
    }

    if (!this.widget.active) {
      this.deactivate();
      return;
    }
  }

  deactivate() {
    this.manager.widgetDeactivated(this);
    this.container.visible = false;
  }

  reset() {
    this.container.visible = false;
  }
}
