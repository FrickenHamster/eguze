import Virus from './Virus.js';
import { ENTITY_STATES } from '../entities/Entity.js';

const MET_STATES = {
  ATTACK_SHOCKWAVE: 100,
};

export default class MetVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);

    this.hasTotem = false;
  }

  aiAction() {
    if (!this.hasTotem) return;
    if (this.state !== ENTITY_STATES.WAIT) {
      return this.aiWait();
    }

    const navi = this.manager.bnEngine.naviManager.activeNavis[0];
    if (navi.gridY > this.gridY) {
      if (this.grid.tileMovable(this.gridX, this.gridY + 1, this.team))
        this.moveTo(this.gridX, this.gridY + 1);
      else this.attack();
    } else if (navi.gridY < this.gridY) {
      if (this.grid.tileMovable(this.gridX, this.gridY - 1, this.team))
        this.moveTo(this.gridX, this.gridY - 1);
      else this.attack();
    } else {
      this.attack();
    }
  }

  logicStep(props) {
    switch (this.state) {
      case MET_STATES.SHOOT: {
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
            type: 'shockwave',
            team: this.team,
            bulletBaseId: 0,
            damage: this.virusBase.attackDamage,
          });
          break;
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

  startShoot() {}
}
