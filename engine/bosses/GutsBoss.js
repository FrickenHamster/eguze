import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';
import { TILE_TYPE_IDS } from '../grid/Tile.js';
import { triggerAttack } from '../entities/Combat.js';

const GUTS_STATE = {
  ATTACK_GUTS_PUNCH: 100,
  ATTACK_GUTS_FIST: 101,
  ATTACK_GUTS_SHOCKWAVE: 102,
  ATTACK_GUTS_QUAKE: 103,
};

const AI_STATE = {
  MOVE: 0,
  ATTACK_GUTS_PUNCH: 1,
  ATTACK_GUTS_FIST: 2,
  ATTACK_GUTS_SHOCKWAVE: 3,
  ATTACK_GUTS_QUAKE: 4,
};

const MOVE_SETS = {
  0: [
    {
      value: 'gutsFist',
      weight: 800,
    },
    {
      value: 'gutsShockwave',
      weight: 10,
    },
    {
      value: 'gutsQuake',
      weight: 4,
    },
  ],
  1: [
    {
      value: 'gutsPunch',
      weight: 8,
    },
    {
      value: 'gutsShockwave',
      weight: 12,
    },
    {
      value: 'gutsQuake',
      weight: 8,
    },
  ],
};

export default class GutsBoss extends Boss {
  constructor(manager, grid) {
    super(manager, grid);
  }

  spawn(props) {
    super.spawn(props);
    this.options = MOVE_SETS[this.bossBase.moveSet ?? 0];

    this.aiMoveCount = this.bossBase.aiMoveCount;
    this.aiState = 0;
    this.aiAction();
  }

  logicStep(props) {
    if (!this.alive) return;
    switch (this.state) {
      case GUTS_STATE.ATTACK_GUTS_PUNCH: {
        if (this.stateTime === this.attackDuration) {
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
        } else if (this.stateTime === this.attackFrame) {
          // Guts Punch - powerful single target attack
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX - 1,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 300,
            damage: Math.ceil(35 * this.bossBase.damageMod),
          });
        } else if (this.stateTime === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case GUTS_STATE.ATTACK_GUTS_FIST: {
        if (this.stateTime === this.attackDuration) {
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
        } else if (this.stateTime === this.attackFrame) {
          triggerAttack(this.grid, this.gridX, this.gridY, {
            hitPattern: 'sword',
            team: this.team,
            source: this,
            damage: Math.ceil(40 * this.bossBase.damageMod),
          });
        } else if (this.stateTime === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case GUTS_STATE.ATTACK_GUTS_SHOCKWAVE: {
        if (this.stateTime === this.attackDuration) {
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
        } else if (this.stateTime === this.attackFrame) {
          const navi = this.manager.bnEngine.naviManager.activeNavis[0];
          if (navi) {
            this.manager.bnEngine.bulletManager.spawnBullet({
              gridX: this.gridX - 1,
              gridY: this.gridY,
              team: this.team,
              bulletBaseId: 0,
              damage: Math.ceil(30 * this.bossBase.damageMod),
            });
          }
        } else if (this.stateTime === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case GUTS_STATE.ATTACK_GUTS_QUAKE: {
        if (this.stateTime === this.attackDuration) {
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
        } else if (this.stateTime === this.attackFrame) {
          triggerAttack(this.grid, this.gridX - 1, this.gridY, {
            hitPattern: 'single',
            team: this.team,
            source: this,
            damage: 50,
          });

          let tiles = this.grid.teamTiles(0);

          for (const tile of tiles) {
            if (tile.type === TILE_TYPE_IDS.CRACKED) {
              if (!tile.isClear()) {
                continue;
              }
              tile.setType(TILE_TYPE_IDS.BROKEN, false);
            } else if (tile.type !== TILE_TYPE_IDS.BROKEN) {
              tile.setType(TILE_TYPE_IDS.CRACKED, false);
            }
          }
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
    switch (this.aiState) {
      case AI_STATE.MOVE:
      default:
        if (this.state === ENTITY_STATES.MOVE) {
          this.aiWait(this.bossBase.aiWaitDuration);
        } else {
          if (this.aiMoveCount === 0) {
            this.aiMoveCount = this.bossBase.aiMoveCount;

            const options = this.options.filter(o => {
              switch (o.value) {
                case 'gutsFist': {
                  const tile = this.grid.tileAtPos(navi.gridX + 1, navi.gridY);
                  return (
                    tile &&
                    tile.team === this.team &&
                    tile.canMoveTo({ excludeEntities: [this] })
                  );
                }
              }
              return true;
            });

            const attack = weightedRandom(options);

            switch (attack) {
              case 'gutsPunch':
                this.startGutsPunchAttack();
                break;

              case 'gutsFist':
                this.startGutsFistAttack();
                break;

              case 'gutsShockwave':
                this.startGutsShockwaveAttack();
                break;

              case 'gutsQuake':
                this.startGutsQuakeAttack();
                break;
            }
          } else {
            const tile = this.grid.randomFreeTile(this.team);
            if (tile) {
              this.moveTo(tile.gridX, tile.gridY);
            } else {
              this.aiWait(this.bossBase.aiWaitDuration);
            }
            this.aiMoveCount--;
          }
        }
        break;
    }
  }

  startGutsPunchAttack() {
    this.windUpDuration = 10;
    this.attackDuration = 15;
    this.attackFrame = 8;
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    const tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);
    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: GUTS_STATE.ATTACK_GUTS_PUNCH,
        stateTime: this.windUpDuration + this.attackDuration,
        callback: () => {
          this.actorEventQueue.push({
            type: 'showAttackAni',
            animationKey: 'cannon',
          });
        },
      },
    ];
  }

  startGutsFistAttack() {
    this.windUpDuration = 10;
    this.attackDuration = 15;
    this.attackFrame = 8;
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    const tile = this.grid.tileAtPos(navi.gridX + 1, navi.gridY);
    if (
      !tile ||
      !tile.team === this.team ||
      !tile.canMoveTo({ excludeEntities: [this] })
    )
      return this.aiAction();
    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: GUTS_STATE.ATTACK_GUTS_FIST,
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

  startGutsShockwaveAttack() {
    this.windUpDuration = 12;
    this.attackDuration = 18;
    this.attackFrame = 6;

    const tile = this.grid.randomFreeTile(this.team);

    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: GUTS_STATE.ATTACK_GUTS_SHOCKWAVE,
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

  startGutsQuakeAttack() {
    this.windUpDuration = 20;
    this.attackDuration = 25;
    this.attackFrame = 12;

    const tile = this.grid.randomFreeFrontTile(this.team);

    if (!tile) return this.aiAction();

    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: GUTS_STATE.ATTACK_GUTS_QUAKE,
        stateTime: this.windUpDuration + this.attackDuration,
        callback: () => {
          this.actorEventQueue.push({
            type: 'showAttackAni',
            animationKey: 'cannon',
          });
        },
      },
    ];
  }
}
