import {
  AnimatedSprite,
  Assets,
  Container,
  Graphics,
  Sprite,
  Text,
} from 'pixi.js';
import { TILE_WIDTH } from '#config/gridConstants';
import { NAVI_STATES } from 'eguze-engine/navis/Navi.js';
import { ENTITY_STATES } from 'eguze-engine/entities/Entity.js';

const STATES = {
  IDLE: 0,
  MOVING: 1,
};
export default class NaviActor {
  constructor(manager, gridActor) {
    this.manager = manager;
    this.container = new Container();
    this.gridActor = gridActor;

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

    this.sprite = new Sprite();

    this.container.addChild(this.sprite);

    this.chargeMarker = new Graphics();
    this.chargeMarker.visible = false;
    this.container.addChild(this.chargeMarker);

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
  }

  activate({ navi }) {
    this.navi = navi;
  }

  spawn({ navi }) {
    this.navi = navi;

    const attackAni = Assets.get('sword');

    this.attackSprite = new AnimatedSprite(Object.values(attackAni.textures));
    this.attackSprite.position.set(20, -40);
    this.attackSprite.anchor.set(0, 0.5);
    this.attackSprite.visible = false;
    this.container.addChild(this.attackSprite);
    const ss = Assets.get('usagibobo');

    this.sprite.texture = ss;

    this.updateSprite();

    this.sprite.anchor.set(0.5, 1);

    if (navi.team !== this.manager.gameWorld.selfTeam) {
      this.sprite.scale.x = -1;
      this.attackSprite.scale.x = -1;
    }

    this.gridActor.updateActorContainer(this.container, navi.gridY);

    this.state = STATES.IDLE;

    this.lastGridY = navi.gridY;

    this.container.visible = true;

    this.healthText.visible = navi.team !== this.manager.gameWorld.selfTeam;
  }

  logicStep() {
    let actorEvent = this.navi.actorEventQueue.shift();
    while (actorEvent) {
      switch (actorEvent.type) {
        case 'startChip':
          const attackAni = Assets.get(this.navi.currentChipBase.animationKey);

          this.attackSprite.textures = Object.values(attackAni.textures);
          this.attackSprite.visible = true;
          this.attackSprite.animationSpeed = 0.5;
          this.attackSprite.play();
          this.attackSprite.loop = false;
          this.attackSprite.onComplete = () =>
            (this.attackSprite.visible = false);

          this.attackMarker.visible = true;
          this.chargeMarker.visible = false;
          break;
        case 'startBuster':
          this.attackMarker.visible = true;
          this.chargeMarker.visible = false;
          break;
        case 'startWindup': {
          const attackAni = Assets.get(actorEvent.aniKey);

          this.attackSprite.textures = Object.values(attackAni.textures);
          this.attackSprite.visible = true;
          this.attackSprite.animationSpeed = 0.5;
          this.attackSprite.loop = false;
          this.attackSprite.onComplete = () =>
            (this.attackSprite.visible = false);

          this.attackMarker.visible = true;
          break;
        }
        case 'startAttack':
          this.attackSprite.play();
          break;
        case 'endChip':
        case 'endBuster':
          this.attackMarker.visible = false;
          break;

        case 'startCharge':
          this.chargeMarker.beginFill(0xe8e549);
          this.chargeMarker.drawRect(-10, -10, 20, 20);
          this.chargeMarker.position.set(5, -28);
          this.chargeMarker.endFill();
          this.chargeMarker.visible = true;
          break;
        case 'chargeMax':
          this.chargeMarker.beginFill(0x4ce8dc);
          this.chargeMarker.drawRect(-10, -10, 20, 20);
          this.chargeMarker.position.set(5, -28);
          this.chargeMarker.endFill();
          this.chargeMarker.visible = true;
          break;
        case 'endCharge':
          this.chargeMarker.visible = false;
          break;

        case 'hitEffect':
          this.manager.gameWorld.effectManager.spawnBulletImpactEffect({
            ...actorEvent,
          });
          break;
      }

      actorEvent = this.navi.actorEventQueue.shift();
    }

    switch (this.navi.state) {
      case ENTITY_STATES.MOVE: {
        this.sprite.scale.x =
          Math.abs(this.navi.stateTime - this.navi.currentMoveDuration / 2) /
            this.navi.currentMoveDuration +
          0.5;
        if (this.navi.team !== this.manager.gameWorld.selfTeam) {
          this.sprite.scale.x = -this.sprite.scale.x;
        }
        break;
      }
    }
    this.updateSprite();
  }

  updateSprite() {
    const gridWidth = TILE_WIDTH * 6;
    const x =
      this.manager.gameWorld.selfTeam === 0
        ? this.navi.posX
        : gridWidth - this.navi.posX;
    this.container.position.set(x, this.navi.posY);

    this.attackMarker.visible =
      this.navi.state === NAVI_STATES.BUSTER ||
      this.navi.state === NAVI_STATES.CHIP;
    this.stunMarker.visible = this.navi.state === ENTITY_STATES.STUN;

    if (this.lastGridY !== this.navi.gridY) {
      this.gridActor.updateActorContainer(this.container, this.navi.gridY);
      this.lastGridY = this.navi.gridY;
    }

    this.healthText.text = this.navi.health;
  }

  reset() {
    this.container.visible = false;
    this.stunMarker.visible = false;
    this.attackMarker.visible = false;
  }
}
