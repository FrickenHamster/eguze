import {
  AnimatedSprite,
  Assets,
  Container,
  Graphics,
  Sprite,
  Text,
} from 'pixi.js';
import { ENTITY_STATES } from 'eguze-engine/entities/Entity.js';
import { NAVI_STATES } from 'eguze-engine/navis/Navi.js';
import { TILE_HEIGHT, TILE_WIDTH } from '#config/gridConstants';

export default class BossActor {
  constructor(manager, gridActor) {
    this.manager = manager;
    this.gridActor = gridActor;

    this.container = new Container();

    this.attackMarker = new Graphics();
    this.attackMarker.beginFill(0xff0000);
    this.attackMarker.drawRect(-30, -80, 60, 80);
    this.attackMarker.endFill();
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
    this.container.addChild(this.sprite);

    this.healthText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.healthText.position.set(0, -130);
    this.healthText.anchor.set(0.5, 0);

    this.container.addChild(this.healthText);

    this.container.visible = false;

    this.moveDuration = 2;

    this.targetSprite = new Sprite();
    this.targetSprite.anchor.set(0.5, 0.5);
    this.targetSprite.visible = false;
  }

  spawn({ boss }) {
    this.boss = boss;
    const ss = Assets.get(boss.bossBase.sprite);

    this.sprite.texture = ss;

    this.healthText.text = boss.health;

    this.lastGridY = this.boss.gridY;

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
    this.gridActor.updateActorContainer(this.container, this.boss.gridY);
    this.gridActor.updateActorTopContainer(this.targetSprite, this.boss.gridY);
    const targetSprite = Assets.get('target');
    this.targetSprite.texture = targetSprite;

    if (boss.team !== this.manager.selfTeam) {
      this.sprite.scale.x = -1;
    }
  }

  logicStep() {
    let actorEvent = this.boss.actorEventQueue.shift();
    while (actorEvent) {
      switch (actorEvent.type) {
        case 'clearAll':
          this.attackMarker.visible = false;
          this.stunMarker.visible = false;
          this.attackSprite.visible = false;
          break;
        case 'startInvincible':
          this.sprite.alpha = 0.6;
          break;
        case 'endInvincible':
          this.sprite.alpha = 1;
          break;
        case 'startAttack':
          this.attackMarker.visible = true;
          break;
        case 'showAttackAni': {
          const attackAni = Assets.get(actorEvent.animationKey);

          this.attackSprite.textures = Object.values(attackAni.textures);
          this.attackSprite.visible = true;
          this.attackSprite.animationSpeed = 0.5;
          this.attackSprite.loop = false;

          this.attackSprite.onComplete = () => {
            if (!actorEvent?.keepShowing) this.attackSprite.visible = false;
            else {
              this.attackSprite.gotoAndStop(0);
            }
          };

          this.attackMarker.visible = true;
          break;
        }
        case 'playAttackAni':
          this.attackSprite.gotoAndPlay(0);
          break;
        case 'endAttack':
          this.attackMarker.visible = false;
          this.attackSprite.visible = false;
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
      actorEvent = this.boss.actorEventQueue.shift();
    }
    this.updateSprite();
  }

  updateSprite() {
    if (this.boss.alive) {
      this.container.position.set(this.boss.posX, this.boss.posY);
      this.healthText.text = this.boss.health;
    } else {
      this.container.visible = false;
    }

    if (this.boss.state === ENTITY_STATES.ATTACK) {
      this.attackMarker.visible = true;
    } else {
      this.attackMarker.visible = false;
    }

    if (this.lastGridY !== this.boss.gridY) {
      this.gridActor.updateActorContainer(this.container, this.boss.gridY);
      this.lastGridY = this.boss.gridY;
    }
  }
}
