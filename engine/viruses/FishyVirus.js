import Virus from './Virus.js';
import { triggerAttack } from '../entities/Combat.js';

const FISHY_STATES = {
  PREPARE: 100,
  DASH: 101,
};

export default class FishyVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
    this.moveDuration = 12;
    this.homeX = this.gridX;
  }

  aiAction() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    if (this.gridY === navi.gridY) {
      this.startPrepare();
    } else {
      if (this.gridY > navi.gridY) {
        this.floatTo(this.gridX, this.gridY - 1);
      } else {
        this.floatTo(this.gridX, this.gridY + 1);
      }
    }
  }

  logicStep(props) {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];

    switch (this.state) {
      case FISHY_STATES.PREPARE: {
        if (this.stateTime === 0) {
          if (this.gridY === navi.gridY) {
            this.startDash();
          } else {
            this.aiAction();
          }
        } else {
          this.stateTime--;
        }
        break;
      }
      case FISHY_STATES.DASH: {
        this.posX -= 14;
        const gridX = Math.floor(this.posX / this.manager.config.TILE_WIDTH);
        if (gridX !== this.gridX) {
          for (const effect of this.virusBase.effects) {
            if (effect.type === 'snare') {
              this.manager.bnEngine.bulletManager.spawnBullet({
                gridX: this.gridX,
                gridY: this.gridY,
                team: this.team,
                bulletBaseId: 200,
                damage: effect.damage,
              });
            }
          }

          if (gridX < 0) {
            this.endDash();
            return;
          } else {
            this.grid.removeEntity(this, this.gridX, this.gridY);
            this.gridX = gridX;
            this.grid.addEntity(this, this.gridX, this.gridY);
          }
        }

        const entities = this.grid.entitiesAtPos(this.gridX, this.gridY);
        if (entities.length > 1) {
          this.endDash();
        }

        triggerAttack(this.grid, this.gridX, this.gridY, {
          team: this.team,
          damage: 20,
        });
        break;
      }
    }
    super.logicStep(props);
  }

  startPrepare() {
    this.state = FISHY_STATES.PREPARE;
    this.stateTime = 5;
  }

  startDash() {
    this.state = FISHY_STATES.DASH;
    this.stateTime = this.virusBase.attackDuration;
    this.actorEventQueue.push({
      type: 'startAttack',
    });
  }

  endDash() {
    this.moveTo(this.homeX, this.gridY, { moveDuration: 6 });
    this.actorEventQueue.push({
      type: 'endAttack',
    });
  }
}
