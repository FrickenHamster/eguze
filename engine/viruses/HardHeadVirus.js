import Virus from './Virus.js';

const HARD_HEAD_STATES = {
  PREPARE: 100,
  SHOOT: 101,
};

export default class HardHeadVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
    this.setBlocking(true);
    this.actorEventQueue.push({
      type: 'startBlock',
    });
  }

  aiAction() {
    this.startPrepare();
  }

  logicStep(props) {
    switch (this.state) {
      case HARD_HEAD_STATES.PREPARE:
        if (this.stateTime === 0) {
          this.startShoot();
        } else {
          this.stateTime--;
        }
        break;
      case HARD_HEAD_STATES.SHOOT: {
        if (
          this.virusBase.attackDuration - this.stateTime ===
          this.virusBase.attackFrame
        ) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 60,
            damage: this.virusBase.attackDamage,
            targetX: this.tarGridX,
            targetY: this.tarGridY,
            tileEffects: this.virusBase.tileEffects,
          });
        }
        if (this.stateTime === 0) {
          this.actorEventQueue.push({
            type: 'endAttack',
          });
          this.setBlocking(true);
          this.actorEventQueue.push({
            type: 'startBlock',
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

  startPrepare() {
    this.state = HARD_HEAD_STATES.PREPARE;
    this.stateTime = 20;
    this.setBlocking(false);
    this.actorEventQueue.push({
      type: 'endBlock',
    });
  }

  startShoot() {
    this.state = HARD_HEAD_STATES.SHOOT;
    this.stateTime = this.virusBase.attackDuration;
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];
    this.tarGridX = navi.gridX;
    this.tarGridY = navi.gridY;
    this.actorEventQueue.push({
      type: 'startAttack',
    });
  }
}
