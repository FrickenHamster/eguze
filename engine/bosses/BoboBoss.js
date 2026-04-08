import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';

const BOBO_STATE = {
  ATTACK_SHOCK: 100,
  BLOCK_BOBO: 101,
  MINIBOMB: 102,
};

const AI_STATE = {
  MOVE: 0,
  ATTACK_SHOCK: 1,
  BLOCK_BOBO: 2,
  MINIBOMB: 3,
};

export default class BoboBoss extends Boss {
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
      case BOBO_STATE.ATTACK_SHOCK: {
        if (this.stateTime === 50) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: 5,
            gridY: 0,
            type: 'shockwave',
            team: this.team,
            bulletBaseId: 0,
            damage: 20 * this.bossBase.damageMod,
          });
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: 5,
            gridY: 2,
            type: 'shockwave',
            team: this.team,
            bulletBaseId: 0,
            damage: 20 * this.bossBase.damageMod,
          });
        } else if (this.stateTime === 20) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: 5,
            gridY: 1,
            type: 'shockwave',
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
      case BOBO_STATE.BLOCK_BOBO: {
        if (this.stateTime === 10) {
          const tiles = this.grid.freeTiles(0).filter(t => t.gridX !== 0);
          if (tiles.length > 0) {
            const n = Math.floor(Math.random() * tiles.length);
            const tile = tiles[n];
            const results = [];

            results.push({
              type: 'widget',
              gridX: tile.gridX,
              gridY: tile.gridY,
              widgetBaseId: 100,
              health: 10,
              team: this.team,
            });

            this.manager.bnEngine.dim(results);
          }
        } else if (this.stateTime === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }
      case BOBO_STATE.MINIBOMB: {
        if (this.stateTime === 20) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 30,
            damage: 20 * this.bossBase.damageMod,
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
                value: 'shock',
                weight: 7,
              },
            ];

            if (this.grid.teamTileEntities(0, true).length < 3) {
              options.push({
                value: 'block-bobo',
                weight: 3,
              });
            }
            const navi = this.manager.bnEngine.naviManager.activeNavis[0];

            const bombTile = this.grid.tileAtPos(navi.gridX + 3, navi.gridY);
            if (bombTile?.team === this.team && bombTile?.canMoveTo()) {
              options.push({
                value: 'minibomb',
                weight: 6,
              });
            }

            const attack = weightedRandom(options);

            switch (attack) {
              case 'shock':
                this.moveTo(5, 1);
                this.aiState = AI_STATE.ATTACK_SHOCK;

                this.actionQueue = [
                  {
                    state: BOBO_STATE.ATTACK_SHOCK,
                    stateTime: 70,
                  },
                ];
                break;
              case 'block-bobo':
                this.aiState = AI_STATE.BLOCK_BOBO;

                this.moveTo(5, 1);
                this.actionQueue.push({
                  state: BOBO_STATE.BLOCK_BOBO,
                  stateTime: 30,
                });
                break;
              case 'minibomb':
                this.aiState = AI_STATE.MINIBOMB;

                this.moveTo(bombTile.gridX, bombTile.gridY);
                this.actionQueue.push({
                  state: BOBO_STATE.MINIBOMB,
                  stateTime: 30,
                });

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

  shockAttack() {
    this.state = BOBO_STATE.ATTACK_SHOCK;
    this.stateTime = 70;
  }

  boboBlockAttack() {
    this.state = BOBO_STATE.BLOCK_BOBO;
    this.stateTime = 30;
  }
}
