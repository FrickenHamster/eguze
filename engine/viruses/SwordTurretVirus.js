import Virus from './Virus.js';
import { triggerAttack } from '../entities/Combat.js';
const SWORD_TURRET_VIRUS = {
  SCAN: 100,
  ATTACK: 101,
};

export default class SwordTurretVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
  }

  aiAction() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];
    let inRange = false;
    switch (this.virusBase.hitPattern) {
      case 'sword':
        break;
      case 'wideSword': {
        inRange =
          Math.abs(navi.gridY - this.gridY) <= 1 &&
          navi.gridX === this.gridX - 1;
      }
    }
    if (inRange) {
      this.startAttack();
    } else {
      this.aiWait(1);
    }
  }

  logicStep(props) {
    switch (this.state) {
      case SWORD_TURRET_VIRUS.ATTACK: {
        if (this.stateTime === this.virusBase.attackDuration) {
          this.actorEventQueue.push({
            type: 'startSwordAttack',
          });
        } else if (
          this.virusBase.attackDuration - this.stateTime ===
          this.virusBase.attackFrame
        ) {
          triggerAttack(this.grid, this.gridX, this.gridY, {
            hitPattern: this.virusBase.hitPattern,
            team: this.team,
            source: this,
            damage: this.virusBase.attackDamage,
          });
        }
        if (this.stateTime === 0) {
          this.aiWait();
          this.actorEventQueue.push({
            type: 'endAttack',
          });
        } else {
          this.stateTime--;
        }
        break;
      }
    }
    super.logicStep(props);
  }

  startAttack() {
    this.state = SWORD_TURRET_VIRUS.ATTACK;
    this.stateTime =
      this.virusBase.attackDuration + this.virusBase.windUpDuration;
    this.actorEventQueue.push({
      type: 'startSwordWindup',
    });
  }
}
