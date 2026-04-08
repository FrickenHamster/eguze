import Virus from './Virus.js';

const SHRIMPY_STATES = {
  SHOOT: 101,
};

export default class ShrimpyVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);

    this.moveYDir = 1;
  }

  aiAction() {
    const scanEntity = this.grid.scanEntity(this.gridX - 1, this.gridY, -1, 5);

    if (scanEntity && scanEntity.team !== this.team) {
      this.startShoot();
    } else {
      const end =
        (this.moveYDir === 1 && this.gridY === 2) ||
        (this.moveYDir === -1 && this.gridY === 0);
      if (
        end ||
        !this.grid.tileMovable(
          this.gridX,
          this.gridY + this.moveYDir,
          this.team,
        )
      ) {
        this.moveYDir = -this.moveYDir;
        this.aiWait(5);
      } else {
        this.floatTo(this.gridX, this.gridY + this.moveYDir);
      }
    }
  }

  logicStep(props) {
    switch (this.state) {
      case SHRIMPY_STATES.SHOOT: {
        if (
          this.virusBase.attackDuration - this.stateTime ===
          this.virusBase.attackFrame
        ) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX - 1,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 70,
            damage: this.virusBase.attackDamage,
            hitPattern: 'shotgun',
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
    this.state = SHRIMPY_STATES.SHOOT;
    this.stateTime = this.virusBase.attackDuration;
    this.actorEventQueue.push({
      type: 'startAttack',
    });
  }
}
