import Entity from '../entities/Entity.js';
import { getBossBase } from './BossBase.js';

export default class Boss extends Entity {
  constructor(manager, grid) {
    super(manager, grid);
  }

  spawn({ gridX, gridY, team, bossBaseId, entityId, element }) {
    this.bossBaseId = bossBaseId;
    this.bossBase = getBossBase(bossBaseId);

    super.spawn({
      gridX,
      gridY,
      team,
      entityId,
      element: this.bossBase.element,
    });

    this.type = this.bossBase.type;

    this.moveDuration = 4;
    this.health = this.bossBase.health;
    this.maxHealth = this.bossBase.health;
    this.breakPoint = Math.max(this.maxHealth / 6, 100);

    this.breaker = 0;
    this.breakerTimer = 0;
    this.invincibleTimer = 0;

    this.aiWait();

    this.snapPosToGrid();
  }

  logicStep(props) {
    if (!this.active) return;
    super.logicStep(props);

    if (this.breakerTimer > 0) {
      this.breakerTimer--;
      if (this.breakerTimer === 0) {
        this.breaker = 0;
      }
    }
    if (this.invincibleTimer > 0) {
      this.invincibleTimer--;
      if (this.invincibleTimer === 0) {
        this.actorEventQueue.push({
          type: 'endInvincible',
        });
      }
    }
  }

  aiAction() {
    const tile = this.grid.randomFreeTile(this.team);
    if (tile) {
      this.moveTo(tile.gridX, tile.gridY);
    } else {
      this.aiWait();
    }
  }

  takeDamage(damage, props) {
    if (this.invincibleTimer > 0) {
      return;
    }
    this.breaker += damage;
    this.breakerTimer = 60;
    if (this.breaker >= this.breakPoint) {
      this.invincibleTimer = 60;
      this.actorEventQueue.push({
        type: 'startInvincible',
      });
      this.stun(30);
    }
    super.takeDamage(damage, props);
  }

  die() {
    this.manager.bossDied();
    super.die();
  }
}
