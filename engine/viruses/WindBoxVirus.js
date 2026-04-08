import Virus from './Virus.js';

const STATES = {
  SCAN: 100,
  ATTACK: 101,
};

export default class WindBoxVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
  }

  aiAction() {
    this.startAttack();
  }

  logicStep(props) {
    switch (this.state) {
      case STATES.ATTACK: {
        const dir = this.team === 0 ? 1 : -1;

        if (this.stateTime === 18) {
          for (const effect of this.virusBase.effects) {
            switch (effect.type) {
              case 'push': {
                const navi = this.manager.bnEngine.naviManager.activeNavis[0];
                //TODO: move all entities
                navi.floatTo(navi.gridX + dir, navi.gridY, {
                  moveDuration: 3,
                  checkFree: true,
                });
                break;
              }
              case 'pull': {
                const navi = this.manager.bnEngine.naviManager.activeNavis[0];
                //TODO: move all entities
                navi.floatTo(navi.gridX - dir, navi.gridY, {
                  moveDuration: 3,
                  checkFree: true,
                });
                break;
              }
            }
          }
        }
        if (this.stateTime === 0) {
          this.aiWait();
        } else {
          this.stateTime--;
        }
        break;
      }
    }
    super.logicStep(props);
  }

  startAttack() {
    this.state = STATES.ATTACK;
    this.currentHitEntities = [];
    this.stateTime =
      this.virusBase.windUpDuration + this.virusBase.attackDuration;
  }

  canBeStunned() {
    return false;
  }
}
