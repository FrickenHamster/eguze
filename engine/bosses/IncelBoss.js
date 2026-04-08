import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';

const INCEL_STATE = {
  ATTACK_FISSURE: 100,
  ATTACK_RAPID: 101,
  ATTACK_STUN_BOMB: 102,
};

const AI_STATE = {
  MOVE: 0,
  ATTACK_FISSURE: 1,
  ATTACK_RAPID: 2,
  ATTACK_STUN_BOMB: 3,
};

export default class IncelBoss extends Boss {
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
      case INCEL_STATE.ATTACK_FISSURE: {
        if (this.stateTime === 15) {
          const gridY = Math.floor(Math.random() * 3);
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: 3,
            gridY,
            type: 'shockwave',
            team: this.team,
            bulletBaseId: 0,
            damage: 20 * this.bossBase.damageMod,
            tileEffects: [
              {
                type: 'typeChange',
                tileType: 1,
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
      case INCEL_STATE.ATTACK_RAPID: {
        if (this.stateTime === 10) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 12,
            damage: 20 * this.bossBase.damageMod,
          });
        } else if (this.stateTime === 0) {
          this.aiAction();
        }
        this.stateTime--;
        break;
      }
      case INCEL_STATE.ATTACK_STUN_BOMB: {
        const navi = this.manager.bnEngine.naviManager.activeNavis[0];

        if (this.stateTime === 30) {
          for (let i = 0; i < 2; i++) {
            const tile = this.grid.randomFreeTile(0);
            this.manager.bnEngine.bulletManager.spawnBullet({
              gridX: tile.gridX,
              gridY: tile.gridY,
              team: this.team,
              bulletBaseId: 2,
              triggerDelay: 30,
              damage: 20 * this.bossBase.damageMod,
              effects: [{ type: 'stun', duration: 30 }],
            });
          }
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: navi.gridX,
            gridY: navi.gridY,
            team: this.team,
            bulletBaseId: 2,
            triggerDelay: 30,
            damage: 20 * this.bossBase.damageMod,
            effects: [{ type: 'stun', duration: 30 }],
          });
        } else if (this.stateTime === 0) {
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
      case AI_STATE.ATTACK_RAPID: {
        if (this.aiMoveCount === 0) {
          this.aiState = AI_STATE.MOVE;
          this.aiMoveCount = 5;
          this.aiWait();
        } else {
          const navi = this.manager.bnEngine.naviManager.activeNavis[0];

          let tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);
          if (tile) {
            this.moveTo(tile.gridX, tile.gridY);

            this.actionQueue = [
              {
                state: INCEL_STATE.ATTACK_RAPID,
                stateTime: 15,
              },
            ];
          } else {
            this.rapidAttack();
          }
          this.aiMoveCount--;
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
                value: 'fissure',
                weight: 8,
              },
              {
                value: 'rapid',
                weight: 10,
              },
              {
                value: 'stunBomb',
                weight: 100,
              },
            ];

            const attack = weightedRandom(options);

            switch (attack) {
              case 'fissure':
                this.moveTo(3, 1);
                this.aiState = AI_STATE.ATTACK_FISSURE;

                this.actionQueue = [
                  {
                    state: INCEL_STATE.ATTACK_FISSURE,
                    stateTime: 30,
                  },
                ];
                break;
              case 'rapid': {
                this.aiState = AI_STATE.ATTACK_RAPID;
                this.aiMoveCount = 5;
                this.aiWait(1);
                break;
              }
              case 'stunBomb': {
                this.aiState = AI_STATE.ATTACK_STUN_BOMB;
                this.state = INCEL_STATE.ATTACK_STUN_BOMB;
                this.stateTime = 45;
                break;
              }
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

  rapidAttack() {
    this.state = INCEL_STATE.ATTACK_RAPID;
    this.stateTime = 15;
  }

  stunBombAttack() {
    this.aiState = AI_STATE.ATTACK_STUN_BOMB;
    this.state = INCEL_STATE.ATTACK_STUN_BOMB;
    this.stateTime = 45;
  }
}
