import Virus from './Virus.js';
import { ENTITY_STATES } from '../entities/Entity.js';

const DODGER_STATES = {
  SHOOT: 101,
};

export default class DodgerVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
    this.aiMoveCount = 5;
  }

  aiAction() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];
    if (this.aiMoveCount > 0) {
      this.aiMoveCount--;
      const freeTiles = [];
      for (let i = 0; i < 3; i++) {
        if (i === this.gridY || i === navi.gridY) continue;
        const tile = this.grid.tileAtPos(this.gridX, i);
        if (this.grid.tileMovable(this.gridX, i, this.team)) {
          freeTiles.push(tile);
        }
      }
      if (freeTiles.length > 0) {
        const n = Math.floor(Math.random() * freeTiles.length);
        const tt = freeTiles[n];
        this.moveTo(tt.gridX, tt.gridY);
        this.actionQueue = [
          {
            state: ENTITY_STATES.WAIT,
            stateTime: this.waitDuration,
          },
        ];
      } else {
        this.aiWait();
      }
    } else {
      this.startShoot();
      this.aiMoveCount = 5;
    }
  }

  logicStep(props) {
    switch (this.state) {
      case DODGER_STATES.SHOOT: {
        if (
          this.virusBase.attackDuration - this.stateTime ===
          this.virusBase.attackFrame
        ) {
          const navi = this.manager.bnEngine.naviManager.activeNavis[0];

          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX - 1,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 80,
            damage: this.virusBase.attackDamage,
            targetEntity: navi,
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
    this.state = DODGER_STATES.SHOOT;
    this.stateTime = this.virusBase.attackDuration;
    this.actorEventQueue.push({
      type: 'startAttack',
    });
  }
}
