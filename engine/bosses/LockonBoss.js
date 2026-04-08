import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';
import { triggerAttack } from '../entities/Combat.js';

const LOCKON_STATE = {
  ATTACK_SUPPRESSING: 100,
  ATTACK_LINE: 101,
  ATTACK_SNIPER_SEARCH: 102,
  ATTACK_SNIPER_SHOOT: 103,
};

const AI_STATE = {
  MOVE: 0,
  ATTACK_SUPPRESSING: 1,
  ATTACK_LINE: 2,
  ATTACK_SNIPER: 3,
};

export default class LockonBoss extends Boss {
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
      case LOCKON_STATE.ATTACK_SUPPRESSING: {
        if (this.stateTime > 10) {
          if (this.stateTime % 14 === 0) {
            this.actorEventQueue.push({
              type: 'playAttackAni',
              keepShowing: true,
            });
            const tiles = this.grid.randomTiles(2, 0);

            for (const tile of tiles) {
              this.manager.bnEngine.bulletManager.spawnBullet({
                gridX: tile.gridX,
                gridY: tile.gridY,
                team: this.team,
                bulletBaseId: 20,
                damage: 20 * this.bossBase.damageMod,
              });
            }
          }
        } else if (this.stateTime === 0) {
          this.actorEventQueue.push({
            type: 'endAttack',
          });
          this.state = ENTITY_STATES.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case LOCKON_STATE.ATTACK_LINE: {
        if (this.stateTime === this.attackDuration) {
          const tile = this.shootTiles.shift();
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: tile.gridX,
            gridY: tile.gridY,
            team: this.team,
            bulletBaseId: 21,
            damage: 20 * this.bossBase.damageMod,
          });
          if (this.shootTiles.length > 0) {
            this.stateTime += 4;
          }
        } else if (this.stateTime === 0) {
          this.state = ENTITY_STATES.MOVE;
          this.actorEventQueue.push({
            type: 'endAttack',
          });
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case LOCKON_STATE.ATTACK_SNIPER_SEARCH: {
        const entities = this.grid.entitiesAtPos(this.targetX, this.targetY);

        if (entities.length > 0) {
          this.startSniperShoot(this.targetX, this.targetY);
        } else {
          if (this.targetTime === 0) {
            const navi = this.manager.bnEngine.naviManager.activeNavis[0];

            if (this.targetX > navi.gridX) {
              this.targetX--;
            } else if (this.targetX < navi.gridX) {
              this.targetX++;
            } else if (this.targetY > navi.gridY) {
              this.targetY--;
            } else if (this.targetY < navi.gridY) {
              this.targetY++;
            }
            this.actorEventQueue.push({
              type: 'target',
              gridX: this.targetX,
              gridY: this.targetY,
            });
            this.targetTime = 8;
          } else {
            this.targetTime--;
          }
        }

        break;
      }

      case LOCKON_STATE.ATTACK_SNIPER_SHOOT: {
        if (this.stateTime === 10) {
          triggerAttack(this.grid, this.targetX, this.targetY, {
            team: this.team,
            damage: 50 * this.bossBase.damageMod,

            hitAniKey: 'bullet-impact-2',
            dontDamage: !this.manager.bnEngine.actualAction,
          });
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
          this.actorEventQueue.push({
            type: 'endTarget',
            gridX: this.targetX,
            gridY: this.targetY,
          });
        } else if (this.stateTime === 0) {
          this.state = ENTITY_STATES.MOVE;
          this.aiAction();

          this.actorEventQueue.push({
            type: 'endAttack',
          });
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
                value: 'suppressing',
                weight: 8,
              },
              {
                value: 'line',
                weight: 10,
              },
              {
                value: 'sniper',
                weight: 8,
              },
            ];

            const attack = weightedRandom(options);

            switch (attack) {
              case 'suppressing':
                this.startSuppressingAttack();
                break;
              case 'line':
                this.startLineAttack();
                break;
              case 'sniper':
                this.startSniperAttack();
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

  startSuppressingAttack() {
    this.windUpDuration = 20;
    this.attackDuration = 60;

    this.aiState = AI_STATE.ATTACK_SUPPRESSING;

    const tile = this.grid.randomFreeTile(this.team);

    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: LOCKON_STATE.ATTACK_SUPPRESSING,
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

  startLineAttack() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    this.windUpDuration = 20;
    this.attackDuration = 20;

    this.aiState = AI_STATE.ATTACK_LINE;

    const tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);

    this.shootTiles = [];
    for (let i = tile.gridX - 1; i >= 0; i--) {
      this.shootTiles.push(this.grid.tileAtPos(i, tile.gridY));
    }

    if (this.shootTiles.length === 0) {
      this.aiWait();
      return;
    }

    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: LOCKON_STATE.ATTACK_LINE,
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

  startSniperAttack() {
    this.targetX = this.gridX - 1;
    this.targetY = this.gridY;

    this.stateTime = 120;
    this.targetTime = 10;
    this.state = LOCKON_STATE.ATTACK_SNIPER_SEARCH;

    this.actorEventQueue.push(
      {
        type: 'startTarget',
      },
      {
        type: 'target',
        gridX: this.targetX,
        gridY: this.targetY,
      },
      {
        type: 'showAttackAni',
        animationKey: 'psa15Pistol',
      },
    );
  }

  startSniperShoot(targetX, targetY) {
    this.targetX = targetX;
    this.targetY = targetY;
    this.state = LOCKON_STATE.ATTACK_SNIPER_SHOOT;
    this.stateTime = 30;
    this.actorEventQueue.push({
      type: 'startAttack',
    });
  }
}
