import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';
import { triggerAttack } from '../entities/Combat.js';

const NORMIE_STATE = {
  SHOOT: 100,
  ATTACK_SWORD: 101,
  ATTACK_SHOCKWAVE: 101,
};

const AI_STATE = {
  MOVE: 0,
};

export default class NormieBoss extends Boss {
  constructor(manager, grid) {
    super(manager, grid);
  }

  spawn(props) {
    super.spawn(props);

    this.aiMoveCount = 3;
    this.aiState = 0;
    this.aiAction();
  }

  logicStep(props) {
    if (!this.alive) return;
    switch (this.state) {
      case NORMIE_STATE.SHOOT: {
        if (this.stateTime === this.attackDuration) {
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
        } else if (this.stateTime === this.attackFrame) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 11,
            damage: 20 * this.bossBase.damageMod,
          });
        } else if (this.stateTime === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case NORMIE_STATE.ATTACK_SHOCKWAVE: {
        if (this.stateTime === this.attackDuration) {
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
        } else if (this.stateTime === this.attackFrame) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 0,
            damage: 20 * this.bossBase.damageMod,
          });
        } else if (this.stateTime === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case NORMIE_STATE.ATTACK_SWORD: {
        if (this.stateTime === this.attackDuration) {
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
        } else if (this.stateTime === this.attackDuration - this.attackFrame) {
          triggerAttack(this.grid, this.gridX, this.gridY, {
            hitPattern: 'sword',
            team: this.team,
            source: this,
            damage: 30 * this.bossBase.damageMod,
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
    switch (this.aiState) {
      case AI_STATE.MOVE:
      default:
        if (this.state === ENTITY_STATES.MOVE) {
          this.aiWait();
        } else {
          if (this.aiMoveCount === 0) {
            this.aiMoveCount = 5;

            const options = [
              {
                value: 'shoot',
                weight: 7,
              },
              {
                value: 'shockwave',
                weight: 70,
              },
            ];

            const navi = this.manager.bnEngine.naviManager.activeNavis[0];

            if (
              this.grid.tileAtPos(navi.gridX + 1, navi.gridY).team === this.team
            ) {
              options.push({
                value: 'sword',
                weight: 10,
              });
            }

            const attack = weightedRandom(options);

            switch (attack) {
              case 'shoot':
                this.shootAttack();
                break;
              case 'sword':
                this.startSwordAttack();
                break;
              case 'shockwave':
                this.startShockwave();
                break;
            }
          } else {
            const tile = this.grid.randomFreeTile(this.team);
            if (tile) {
              this.moveTo(tile.gridX, tile.gridY);
            } else {
              this.aiWait();
            }
            this.aiMoveCount--;
          }
        }
        break;
    }
  }

  shootAttack() {
    this.windUpDuration = 15;
    this.attackDuration = 15;
    this.attackFrame = 8;
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    let tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);

    if (tile) {
      this.moveTo(tile.gridX, tile.gridY);

      this.actionQueue = [
        {
          state: NORMIE_STATE.SHOOT,
          stateTime: this.windUpDuration + this.attackDuration,
          callback: () => {
            this.actorEventQueue.push({
              type: 'showAttackAni',
              animationKey: 'psa15Pistol',
            });
          },
        },
      ];
    }
  }

  startSwordAttack() {
    this.windUpDuration = 15;
    this.attackDuration = 15;
    this.attackFrame = 8;

    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    const tile = this.grid.tileAtPos(navi.gridX + 1, navi.gridY);

    if (tile.team !== this.team) {
      return this.aiWait();
    }
    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: NORMIE_STATE.ATTACK_SWORD,
        stateTime: this.windUpDuration + this.attackDuration,
        callback: () => {
          this.actorEventQueue.push({
            type: 'showAttackAni',
            animationKey: 'sword',
          });
        },
      },
    ];
  }

  startShockwave() {
    this.windUpDuration = 15;
    this.attackDuration = 20;
    this.attackFrame = 9;

    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    let tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);

    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: NORMIE_STATE.ATTACK_SHOCKWAVE,
        stateTime: this.windUpDuration + this.attackDuration,
        callback: () => {
          this.actorEventQueue.push({
            type: 'showAttackAni',
            animationKey: 'battering-ram',
          });
        },
      },
    ];
  }
}
