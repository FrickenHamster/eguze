import Virus from './Virus.js';
import { ENTITY_STATES } from '../entities/Entity.js';

const BUNNY_STATES = {
  SHOOT: 101,
};

export default class BunnyVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
    this.aiMoveCount = 5;
  }

  aiAction() {
    if (this.aiMoveCount === 0) {
      this.aiMoveCount = 5;
      this.startShoot();
    } else {
      const tile = this.grid.randomFreeTile(this.team);
      if (tile) {
        this.moveTo(tile.gridX, tile.gridY);
        this.actionQueue = [
          {
            state: ENTITY_STATES.WAIT,
            stateTime: this.waitDuration,
          },
        ];
      } else {
        this.aiWait();
      }

      this.aiMoveCount--;
    }
  }

  logicStep(props) {
    switch (this.state) {
      case BUNNY_STATES.SHOOT: {
        if (
          this.virusBase.attackDuration - this.stateTime ===
          this.virusBase.attackFrame
        ) {
          this.actorEventQueue.push({
            type: 'startAttackAni',
          });
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX - 1,
            gridY: this.gridY,
            type: 'bullet',
            team: this.team,
            bulletBaseId: this.virusBase.bulletBaseId,
            damage: this.virusBase.attackDamage,
            effects: this.virusBase.effects,
          });
        }
        if (this.stateTime === 0) {
          this.actorEventQueue.push({
            type: 'endAttack',
          });
          this.aiWait();
        } else {
          this.stateTime--;
        }

        break;
      }
    }
    super.logicStep(props);
  }

  startShoot() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];
    let tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);
    if (!tile) {
      tile = this.grid.randomFreeTile(this.team);
    }
    if (tile) {
      this.moveTo(tile.gridX, tile.gridY);
      this.actionQueue = [
        {
          state: BUNNY_STATES.SHOOT,
          stateTime: this.virusBase.attackDuration,
          callback: () =>
            this.actorEventQueue.push(
              {
                type: 'startAttack',
              },
              {
                type: 'showAttackAni',
                aniKey: 'psa-dagger',
              },
            ),
        },
      ];
    } else {
      this.state = BUNNY_STATES.SHOOT;
      this.stateTime = this.virusBase.attackDuration;
      this.actorEventQueue.push(
        {
          type: 'startAttack',
        },
        {
          type: 'showAttackAni',
          aniKey: 'psa-dagger',
        },
      );
    }
  }
}
