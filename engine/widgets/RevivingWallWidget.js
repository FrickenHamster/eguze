import Widget from './Widget.js';

export default class RevivingWallWidget extends Widget {
  constructor(manager, id, grid) {
    super(manager, id, grid);
  }

  spawn(props) {
    super.spawn(props);
  }

  logicStep(props) {
    if (this.alive === false) {
      if (this.reviveTimer <= 0) {
        this.revive();
      }
      this.reviveTimer--;
    }
  }

  revive() {
    this.alive = true;
    this.actorEventQueue.push({
      type: 'revive',
    });
  }

  die() {
    this.alive = false;
    this.reviveTimer = 150;
    this.actorEventQueue.push({
      type: 'wallDie',
    });
  }
}
