import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';

const ATTACK_STATE = {
  SUMMON_TOTEM: 100,
  ATTACK_SEEKER: 101,
  FIRE_LINE: 102,
};

const AI_STATE = {
  MOVE: 0,
  SUMMON_TOTEM: 1,
  FIRE_LINE: 2,
};

export default class ShamanBoss extends Boss {
  constructor(manager, grid) {
    super(manager, grid);
  }

  spawn(props) {
    super.spawn(props);

    this.aiMoveCount = 1;
    this.aiState = 0;
    this.aiAction();
  }

  logicStep(props) {
    if (!this.alive) return;
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    switch (this.state) {
      case ATTACK_STATE.SUMMON_TOTEM: {
        if (this.stateTime === 10) {
          let tiles = this.grid.freeTiles(1).filter(t => t.gridX === 5);
          if (tiles.length === 0) {
            tiles = this.grid.freeTiles(1);
          }
          if (tiles.length > 0) {
            const n = Math.floor(Math.random() * tiles.length);
            const tile = tiles[n];
            const results = [];

            results.push({
              type: 'widget',
              gridX: tile.gridX,
              gridY: tile.gridY,
              widgetBaseId: 110,
              health: 10 * this.bossBase.damageMod,
              team: this.team,
              targetEntityId: this.entityId,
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
      case ATTACK_STATE.ATTACK_SEEKER: {
        if (this.stateTime === 10) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 80,
            damage: 20 * this.bossBase.damageMod,
            targetEntity: navi,
          });
        } else if (this.stateTime === 0) {
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case ATTACK_STATE.FIRE_LINE: {
        if (this.stateTime === 10) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 0,
            moveDelay: 6,
            damage: 20 * this.bossBase.damageMod,
            targetEntity: navi,
          });
        } else if (this.stateTime === 0) {
          this.aiAction();
        }
        this.stateTime--;
      }
    }

    super.logicStep(props);
  }

  aiAction() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    switch (this.aiState) {
      case AI_STATE.FIRE_LINE: {
        if (this.aiMoveCount === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiMoveCount = 5;
          this.aiWait();
        } else {
          this.aiMoveCount--;
          let tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);
          if (!tile) {
            tile = this.grid.randomFreeTile(this.team);
          }
          if (tile) {
            this.moveTo(tile.gridX, tile.gridY);
            this.actionQueue = [
              {
                state: ATTACK_STATE.FIRE_LINE,
                stateTime: 30,
              },
            ];
          } else {
            this.attackFireLine();
          }
        }
        break;
      }
      case AI_STATE.MOVE:
      default:
        if (this.state === ENTITY_STATES.MOVE) {
          this.aiWait();
        } else {
          if (this.aiMoveCount === 0) {
            this.aiMoveCount = 5;

            const options = [
              {
                value: 'seeker',
                weight: 10,
              },
              {
                value: 'fireLine',
                weight: 10,
              },
            ];

            const entities = this.grid
              .teamTileEntities(1, false)
              .filter(e => e.widgetBaseId === 110);
            if (entities.length === 0) {
              options.push({
                value: 'totem',
                weight: 7,
              });
            }

            const attack = weightedRandom(options);

            switch (attack) {
              case 'seeker': {
                let tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);
                if (tile) {
                  this.moveTo(tile.gridX, tile.gridY);

                  this.actionQueue = [
                    {
                      state: ATTACK_STATE.ATTACK_SEEKER,
                      stateTime: 15,
                    },
                  ];
                } else {
                  this.attackSeeker();
                }

                break;
              }
              case 'fireLine': {
                this.aiState = AI_STATE.FIRE_LINE;
                this.aiMoveCount = 5;
                break;
              }
              case 'totem':
                this.actionTotem();
                break;
              default:
                this.aiMoveCount = 2;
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

  actionTotem() {
    this.state = ATTACK_STATE.SUMMON_TOTEM;
    this.stateTime = 30;
  }

  attackSeeker() {
    this.state = ATTACK_STATE.ATTACK_SEEKER;
    this.stateTime = 30;
  }

  attackFireLine() {
    this.state = ATTACK_STATE.FIRE_LINE;
    this.stateTime = 30;
  }
}
