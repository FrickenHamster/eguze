import Virus from './Virus.js';

const FLAK_STATES = {
  TARGET: 100,
  SHOOT: 101,
};

export default class FlakVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
  }

  aiAction() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];
    if (navi.gridY === this.gridY) {
      this.startTarget();
    } else {
      this.aiWait();
    }
  }

  logicStep(props) {
    switch (this.state) {
      case FLAK_STATES.TARGET: {
        if (this.targetTime === 0) {
          this.targetX--;
          if (this.targetX < 0) {
            this.aiWait();
            this.actorEventQueue.push({
              type: 'endTarget',
            });
          } else {
            this.targetTime = 10;
            this.actorEventQueue.push({
              type: 'target',
              gridX: this.targetX,
              gridY: this.targetY,
            });
          }
        } else {
          this.targetTime--;
        }
        const entities = this.grid.entitiesAtPos(this.targetX, this.targetY);

        if (entities.length > 0) {
          this.startShoot();
        }
        break;
      }

      case FLAK_STATES.SHOOT:
        if (
          this.virusBase.attackDuration - this.stateTime ===
          this.virusBase.attackFrame
        ) {
          const entities = this.grid.entitiesAtPos(this.targetX, this.targetY);

          for (const entity of entities) {
            if (entity.team !== this.team) {
              entity.takeDamage(this.virusBase.attackDamage);
            }
          }
          this.actorEventQueue.push({
            type: 'endTarget',
          });
          this.actorEventQueue.push({
            type: 'endAttack',
          });
        }
        if (this.stateTime === 0) {
          this.aiWait();
        } else {
          this.stateTime--;
        }
        break;
    }
    super.logicStep(props);
  }

  startTarget() {
    this.state = FLAK_STATES.TARGET;
    this.targetX = this.gridX - 1;
    this.targetY = this.gridY;
    this.targetTime = 10;

    this.actorEventQueue.push({
      type: 'startTarget',
    });
    this.actorEventQueue.push({
      type: 'target',
      gridX: this.targetX,
      gridY: this.targetY,
    });
  }

  startShoot() {
    this.state = FLAK_STATES.SHOOT;
    this.stateTime = this.virusBase.attackDuration;
    this.actorEventQueue.push({
      type: 'startAttack',
    });
  }
}
