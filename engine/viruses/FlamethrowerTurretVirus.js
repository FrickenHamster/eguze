import Virus from './Virus.js';

const STATES = {
  SCAN: 100,
  ATTACK: 101,
};

export default class FlamethrowerTurretVirus extends Virus {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
  }

  aiAction() {
    const navi = this.manager.bnEngine.naviManager.activeNavis[0];
    if (navi.gridY === this.gridY) {
      this.startAttack();
    } else {
      this.aiWait(1);
    }
  }

  logicStep(props) {
    switch (this.state) {
      case STATES.ATTACK: {
        const dir = this.team === 0 ? 1 : -1;

        if (this.stateTime === 18) {
          this.actorEventQueue.push(
            {
              type: 'startAttack',
            },
            {
              type: 'startAttackAni',
            },
          );
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX + dir * 1,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 110,
            damage: this.currentDamage,
            hitEntities: this.currentHitEntities,
          });
        } else if (this.stateTime === 15) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX + dir * 2,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 110,
            damage: this.currentDamage,
            hitEntities: this.currentHitEntities,
          });
        } else if (this.stateTime === 12) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX + dir * 3,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 110,
            damage: this.currentDamage,
            hitEntities: this.currentHitEntities,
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

  startAttack() {
    this.state = STATES.ATTACK;
    this.currentHitEntities = [];
    this.stateTime = 28;
    this.actorEventQueue.push({
      type: 'showAttackAni',
      aniKey: 'psa15Pistol',
    });
  }
}
