import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';
import { TILE_TYPE_IDS } from '../grid/Tile.js';
import { triggerAttack } from '../entities/Combat.js';

const ACTION_STATE = {
  CHARGE_LASER: 100,
  ATTACK_FIRE: 101,
};

const AI_STATE = {
  LASER_ATTACK: 1,
};

export default class RamielBoss extends Boss {
  constructor(manager, grid) {
    super(manager, grid);
  }

  spawn(props) {
    props.gridX = 5;
    props.gridY = 1;
    super.spawn(props);

    this.aiMoveCount = 3;
    this.waitDuration = 20;
    this.aiState = 0;
    this.moveDuration = 20;

    this.fireTimer = 60;
    this.aiAction();

    this.moveYDir = 1;

    this.addBuff({
      type: 'stunBlock',
    });
  }

  logicStep(props) {
    if (!this.alive) return;
    switch (this.state) {
      case ACTION_STATE.CHARGE_LASER: {
        if (this.stateTime === 0) {
          this.startLaserAttack();
        }
        this.stateTime--;
        break;
      }

      case ACTION_STATE.ATTACK_FIRE: {
        if (this.stateTime === this.attackFrame) {
          const dir = this.team === 0 ? 1 : -1;
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });

          triggerAttack(this.grid, this.gridX + dir, this.gridY, {
            team: this.team,
            damage: this.currentDamage,
            hitAniKey: 'bullet-impact-2',
            hitPattern: 'laser',
          });
        } else if (this.stateTime === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }
    }

    super.logicStep(props);
  }

  aiAction() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    this.actorEventQueue.push({
      type: 'startBlock',
    });
    this.blocking = true;
    if (this.gridY === navi.gridY) {
      this.startChargeLaser();
    } else {
      const moveYDir = navi.gridY > this.gridY ? 1 : -1;
      const targetTile = this.grid.tileAtPos(this.gridX, this.gridY + moveYDir);
      if (
        targetTile &&
        targetTile.team === this.team &&
        targetTile.canMoveTo()
      ) {
        this.floatTo(targetTile.gridX, targetTile.gridY);
      } else {
        this.aiWait(10);
      }
    }
  }

  startChargeLaser() {
    this.aiState = AI_STATE.LASER_ATTACK;
    this.stateTime = 40;
    this.state = ACTION_STATE.CHARGE_LASER;
    this.actorEventQueue.push({
      type: 'showAttackAni',
      animationKey: 'cannon',
    });
  }

  startLaserAttack() {
    this.actorEventQueue.push({
      type: 'endBlock',
    });
    this.blocking = false;
    this.stateTime = 40;
    this.attackFrame = 15;
    this.currentDamage = 30 * this.bossBase.damageMod;
    this.state = ACTION_STATE.ATTACK_FIRE;
  }
}
