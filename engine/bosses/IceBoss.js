import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';
import { TILE_TYPE_IDS } from '../grid/Tile.js';

const ICE_STATE = {
  ATTACK_ICE_WAVE: 100,
  ATTACK_ICE_BLAST: 101,
  ATTACK_ICICLE: 102,
};

const AI_STATE = {
  MOVE: 0,
  ATTACK_ICE_WAVE: 1,
  ATTACK_RAPID: 2,
  ATTACK_ICICLE: 3,
};

export default class IceBoss extends Boss {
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
      case ICE_STATE.ATTACK_ICE_WAVE: {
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
            tileEffects: [
              {
                type: 'typeChange',
                tileType: TILE_TYPE_IDS.ICE,
              },
            ],
          });
        } else if (this.stateTime === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiAction();
        }
        this.stateTime--;
        break;
      }

      case ICE_STATE.ATTACK_ICICLE: {
        if (this.stateTime === this.attackDuration) {
          this.actorEventQueue.push({
            type: 'playAttackAni',
          });
        } else if (this.stateTime === this.attackDuration - this.attackFrame) {
          const tiles = this.grid.randomTiles(3, 0);
          for (const tile of tiles) {
            this.manager.bnEngine.bulletManager.spawnBullet({
              gridX: tile.gridX,
              gridY: tile.gridY,
              team: this.team,
              bulletBaseId: 2,
              damage: 20 * this.bossBase.damageMod,
              tileEffects: [
                {
                  type: 'typeChange',
                  tileType: TILE_TYPE_IDS.ICE,
                },
              ],
            });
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
          this.aiWait();
        } else {
          if (this.aiMoveCount === 0) {
            this.aiMoveCount = 5;

            const options = [
              {
                value: 'iceWave',
                weight: 8,
              },
              {
                value: 'icicle',
                weight: 8,
              },
            ];

            const attack = weightedRandom(options);

            switch (attack) {
              case 'iceWave':
                this.startIceWaveAttack();
                break;

              case 'icicle':
                this.startIcicleAttack();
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

  startIceWaveAttack() {
    this.windUpDuration = 15;
    this.attackDuration = 15;
    this.attackFrame = 8;

    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    const tile = this.grid.randomFreeTile(this.team);

    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: ICE_STATE.ATTACK_ICE_WAVE,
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

  startIcicleAttack() {
    this.windUpDuration = 20;
    this.attackDuration = 60;
    this.attackFrame = 8;

    const tile = this.grid.randomFreeTile(this.team);

    this.moveTo(tile.gridX, tile.gridY);
    this.actionQueue = [
      {
        state: ICE_STATE.ATTACK_ICICLE,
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
