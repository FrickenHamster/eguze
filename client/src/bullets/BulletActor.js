import { Assets, Container, Graphics, Sprite } from 'pixi.js';
import { TILE_HEIGHT, TILE_WIDTH } from '#config/gridConstants';

export default class BulletActor {
  constructor(manager, gridActor) {
    this.manager = manager;

    this.gridActor = gridActor;

    this.container = new Container();

    this.sprite = new Sprite();
    this.sprite.anchor.set(0.5, 0.5);
    this.container.addChild(this.sprite);

    this.container.visible = false;
  }

  activate({ bullet }) {
    this.bullet = bullet;
  }

  spawn({ bullet }) {
    this.bullet = bullet;

    const ss = Assets.get(bullet.bulletBase.sprite);
    this.sprite.texture = ss;

    this.container.visible = true;
    this.gridActor.updateActorContainer(this.container, bullet.gridY);

    const gridWidth = TILE_WIDTH * 6;
    const x =
      this.manager.gameWorld.selfTeam === 0
        ? this.bullet.posX
        : gridWidth - this.bullet.posX;
    const gx =
      this.manager.gameWorld.selfTeam === 0
        ? this.bullet.gridX
        : 5 - this.bullet.gridX;

    switch (this.bullet.bulletBase.type) {
      case 'shockwave':
      case 'seeker':
        this.lastGridX = bullet.gridX;
        this.lastGridY = bullet.gridY;
        this.manager.gameWorld.gridActor
          .tileActorAtPos(this.lastGridX, this.lastGridY)
          .incHighlight();
        break;
      case 'bullet': {
        break;
      }
      case 'delaySingle': {
        this.manager.gameWorld.gridActor
          .tileActorAtPos(bullet.gridX, bullet.gridY)
          .incHighlight();

        this.container.visible = false;
        break;
      }
      case 'boomer': {
        this.lastGridY = bullet.gridY;
        break;
      }
      case 'blast': {
        this.manager.gameWorld.gridActor
          .tileActorAtPos(bullet.gridX, bullet.gridY)
          .incHighlight();
        break;
      }
      case 'tornado':
      case 'snare': {
        this.container.position.set(x, this.bullet.posY);
        break;
      }
      case 'flame': {
        this.container.position.set(x, this.bullet.posY);
        this.manager.gameWorld.gridActor
          .tileActorAtPos(gx, this.bullet.gridY)
          ?.incHighlight();
        break;
      }
    }

    this.updateSprite();
  }

  logicStep() {
    let actorEvent = this.bullet.actorEventQueue.shift();
    while (actorEvent) {
      switch (actorEvent.type) {
        case 'trigger':
          this.container.visible = true;
          this.manager.gameWorld.gridActor
            .tileActorAtPos(this.bullet.gridX, this.bullet.gridY)
            .decHighlight();
          break;
        case 'hide':
          this.container.visible = false;
          break;
      }

      actorEvent = this.bullet.actorEventQueue.shift();
    }

    if (!this.bullet.active) {
      this.deactivate();
      return;
    }
    this.updateSprite();
  }

  deactivate() {
    this.manager.bulletDeactivated(this);
    this.container.visible = false;
    const gridWidth = TILE_WIDTH * 6;
    const x =
      this.manager.gameWorld.selfTeam === 0
        ? this.bullet.posX
        : gridWidth - this.bullet.posX;
    const gx =
      this.manager.gameWorld.selfTeam === 0
        ? this.bullet.gridX
        : 5 - this.bullet.gridX;
    switch (this.bullet.bulletBase.type) {
      case 'seeker':
      case 'shockwave':
        this.manager.gameWorld.gridActor
          .tileActorAtPos(this.lastGridX, this.lastGridY)
          .decHighlight();
        break;
      case 'bullet': {
        break;
      }
      case 'blast': {
        this.manager.gameWorld.gridActor
          .tileActorAtPos(gx, this.bullet.gridY)
          .decHighlight();
        break;
      }
      case 'flame': {
        this.manager.gameWorld.gridActor
          .tileActorAtPos(gx, this.bullet.gridY)
          ?.decHighlight();
        break;
      }
    }
  }

  updateSprite() {
    if (this.bullet.active) {
      switch (this.bullet.bulletBase.type) {
        case 'shockwave':
        case 'seeker':
          const gx =
            this.manager.gameWorld.selfTeam === 0
              ? this.bullet.gridX
              : 5 - this.bullet.gridX;
          if (
            this.bullet.gridX !== this.lastGridX ||
            this.bullet.gridY !== this.lastGridY
          ) {
            this.manager.gameWorld.gridActor
              .tileActorAtPos(this.lastGridX, this.lastGridY)
              .decHighlight();

            this.lastGridX = this.bullet.gridX;
            this.lastGridY = this.bullet.gridY;
            this.manager.gameWorld.gridActor
              .tileActorAtPos(this.lastGridX, this.lastGridY)
              .incHighlight();
          }
          this.container.position.set(
            gx * TILE_WIDTH + TILE_WIDTH / 2,
            this.bullet.gridY * TILE_HEIGHT + TILE_HEIGHT / 2,
          );
          break;
        case 'bullet':
        case 'delayBullet':
        case 'bubble':
        case 'boomer':
        case 'blast':
        case 'bomb':
        case 'ball': {
          const gridWidth = TILE_WIDTH * 6;
          const x =
            this.manager.gameWorld.selfTeam === 0
              ? this.bullet.posX
              : gridWidth - this.bullet.posX;
          this.container.position.set(x, this.bullet.posY);

          if (this.bullet.gridY !== this.lastGridY) {
            this.gridActor.updateActorContainer(
              this.container,
              this.bullet.gridY,
            );
            this.lastGridY = this.bullet.gridY;
          }
          break;
        }
        case 'delaySingle': {
          const gx =
            this.manager.gameWorld.selfTeam === 0
              ? this.bullet.gridX
              : 5 - this.bullet.gridX;
          this.container.position.set(
            gx * TILE_WIDTH + TILE_WIDTH / 2,
            this.bullet.gridY * TILE_HEIGHT + TILE_HEIGHT / 2,
          );
          break;
        }
      }
    } else {
      this.container.visible = false;
    }
  }

  reset() {
    this.container.visible = false;
  }
}
