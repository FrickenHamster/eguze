import {
  AnimatedSprite,
  Assets,
  Container,
  Graphics,
  Sprite,
  Text,
} from 'pixi.js';
import { TILE_HEIGHT, TILE_WIDTH } from '#config/gridConstants';
import { ENTITY_STATES } from 'eguze-engine/entities/Entity.js';

export default class VirusActor {
  constructor(manager, gridActor) {
    this.manager = manager;

    this.gridActor = gridActor;

    this.container = new Container();

    this.attackMarker = new Graphics();
    this.attackMarker.beginFill(0xff0000);
    this.attackMarker.drawRect(-30, -80, 60, 80);
    this.attackMarker.endFill();
    this.attackMarker.visible = false;
    this.container.addChild(this.attackMarker);

    this.stunMarker = new Graphics();
    this.stunMarker.beginFill(0xffff00);
    this.stunMarker.drawRect(-30, -80, 60, 80);
    this.stunMarker.endFill();
    this.stunMarker.visible = false;
    this.container.addChild(this.stunMarker);

    this.blockMarker = new Graphics();
    this.blockMarker.beginFill(0x153336);
    this.blockMarker.drawRect(-30, -80, 60, 80);
    this.blockMarker.endFill();
    this.blockMarker.visible = false;
    this.container.addChild(this.blockMarker);

    this.sprite = new Sprite();
    this.sprite.position.y = 10;
    this.container.addChild(this.sprite);

    this.healthText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.healthText.position.set(0, -100);
    this.healthText.anchor.set(0.5, 0);

    this.container.addChild(this.healthText);

    this.container.visible = false;

    this.moveDuration = 2;

    this.targetSprite = new Sprite();
    this.targetSprite.anchor.set(0.5, 0.5);
    this.targetSprite.visible = false;
  }
  activate({ virus }) {
    this.virus = virus;
  }

  spawn({ virus }) {
    this.virus = virus;
    const ss = Assets.get(virus.virusBase.sprite);

    this.sprite.texture = ss;

    this.healthText.text = virus.health;

    this.lastGridY = this.virus.gridY;

    this.updateSprite();

    this.sprite.anchor.set(0.5, 1);

    const attackAni = Assets.get('sword');

    this.attackSprite = new AnimatedSprite(Object.values(attackAni.textures));
    this.attackSprite.position.set(-20, -40);
    this.attackSprite.anchor.set(0, 0.5);
    this.attackSprite.visible = false;
    this.attackSprite.scale.x = -1;
    this.container.addChild(this.attackSprite);

    this.container.visible = true;
    this.gridActor.updateActorContainer(this.container, this.virus.gridY);
    this.gridActor.updateActorTopContainer(this.targetSprite, this.virus.gridY);

    const targetSprite = Assets.get('target');
    this.targetSprite.texture = targetSprite;

    if (virus.team !== this.manager.gameWorld.selfTeam) {
      this.sprite.scale.x = -1;
    }
  }

  logicStep() {
    let actorEvent = this.virus.actorEventQueue.shift();
    while (actorEvent) {
      switch (actorEvent.type) {
        case 'clearAll':
          this.attackMarker.visible = false;
          this.stunMarker.visible = false;
          this.attackSprite.visible = false;
          break;
        case 'startAttack':
          this.attackMarker.visible = true;
          break;
        case 'showAttackAni': {
          const attackAni = Assets.get(actorEvent.aniKey);

          this.attackSprite.textures = Object.values(attackAni.textures);
          this.attackSprite.visible = true;
          this.attackSprite.animationSpeed = 0.5;
          this.attackSprite.loop = false;
          const showAfterComplete = !!actorEvent.showAfterComplete;
          this.attackSprite.onComplete = () =>
            (this.attackSprite.visible = showAfterComplete);
          this.attackMarker.visible = true;
          break;
        }
        case 'startSwordWindup':
          const attackAni = Assets.get('sword');

          this.attackSprite.textures = Object.values(attackAni.textures);
          this.attackSprite.visible = true;
          this.attackSprite.animationSpeed = 0.5;
          this.attackSprite.loop = false;
          this.attackSprite.onComplete = () =>
            (this.attackSprite.visible = false);

          this.attackMarker.visible = true;
          break;
        case 'startSwordAttack':
          this.attackSprite.play();
          break;
        case 'startAttackAni':
          this.attackSprite.play();
          break;
        case 'endAttack':
          this.attackMarker.visible = false;
          break;
        case 'startStun':
          this.stunMarker.visible = true;
          break;
        case 'endStun':
          this.stunMarker.visible = false;
          break;
        case 'startBlock':
          this.blockMarker.visible = true;
          break;
        case 'endBlock':
          this.blockMarker.visible = false;
          break;
        case 'startTarget':
          this.targetSprite.visible = true;
          break;
        case 'target':
          this.targetSprite.position.set(
            actorEvent.gridX * TILE_WIDTH + TILE_WIDTH / 2,
            actorEvent.gridY * TILE_HEIGHT,
          );
          this.gridActor.updateActorTopContainer(
            this.targetSprite,
            actorEvent.gridY,
          );
          break;
        case 'endTarget':
          this.targetSprite.visible = false;
          break;
      }
      actorEvent = this.virus.actorEventQueue.shift();
    }

    switch (this.virus.state) {
      case ENTITY_STATES.MOVE: {
        this.sprite.scale.x =
          Math.abs(this.virus.stateTime - this.virus.moveDuration / 2) /
            this.virus.moveDuration +
          0.5;
        if (this.virus.team !== this.manager.gameWorld.selfTeam) {
          this.sprite.scale.x = -this.sprite.scale.x;
        }
        break;
      }
    }

    this.updateSprite();
  }

  updateSprite() {
    if (this.virus.alive) {
      this.container.position.set(this.virus.posX, this.virus.posY);
      this.healthText.text = this.virus.health;
    } else {
      this.container.visible = false;
      this.targetSprite.visible = false;
    }

    if (this.lastGridY !== this.virus.gridY) {
      this.gridActor.updateActorContainer(this.container, this.virus.gridY);
      this.lastGridY = this.virus.gridY;
    }
  }

  reset() {
    this.container.visible = false;
    this.stunMarker.visible = false;
    this.attackMarker.visible = false;
  }
}
