import { TILE_TYPE_IDS } from '../grid/Tile.js';
import { NAVI_STATES } from '../navis/Navi.js';

export const ENTITY_STATES = {
  IDLE: 0,
  MOVE: 1,
  ATTACK: 2,
  WAIT: 3,
  STUN: 4,
  FLOAT: 5,
};

const COUNTER_ELEMENT = {
  water: 'electric',
  electric: 'wood',
  wood: 'fire',
  fire: 'water',
};

export default class Entity {
  constructor(manager, grid) {
    this.manager = manager;
    this.grid = grid;
    this.moveDuration = 4;

    this.active = false;
  }

  spawn({
    gridX,
    gridY,
    team,
    entityId,
    element,
    health,
    maxHealth,
    moveDuration,
    waitDuration,
  }) {
    this.gridX = gridX;
    this.gridY = gridY;
    this.team = team;
    this.entityId = entityId;
    this.element = element;
    this.health = health;
    this.maxHealth = maxHealth || health;
    this.moveDuration = moveDuration;
    this.waitDuration = waitDuration || 25;

    this.grid.addEntity(this, gridX, gridY);
    this.tile = this.grid.tileAtPos(gridX, gridY);

    this.buffs = [];

    this.alive = true;
    this.active = true;

    this.actionQueue = [];
    this.actorEventQueue = [];

    this.undershirtCooldown = 0;

    this.blocking = false;
  }

  logicStep({ tickCount }) {
    switch (this.state) {
      case ENTITY_STATES.MOVE: {
        if (this.stateTime === Math.floor(this.currentMoveDuration / 2)) {
          this.moved = true;
          this.grid.removeEntity(this, this.gridX, this.gridY);
          this.gridX = this.moveTarX;
          this.gridY = this.moveTarY;
          this.grid.addEntity(this, this.gridX, this.gridY);
          this.snapPosToGrid();
          this.grid.unClaimTile(this, this.gridX, this.gridY);
        } else if (this.stateTime === 0) {
          const tile = this.grid.tileAtPos(this.gridX, this.gridY);
          this.tile = tile;

          let nextAction = true;

          if (tile.type === TILE_TYPE_IDS.ICE && this.canSlip()) {
            this.state = NAVI_STATES.IDLE;
            let xx = this.gridX;
            let yy = this.gridY;
            if (this.lastGridX !== this.gridX) {
              xx += this.lastGridX > this.gridX ? -1 : 1;
            } else if (this.lastGridY !== this.gridY) {
              yy += this.lastGridY > this.gridY ? -1 : 1;
            }
            const tile = this.grid.tileAtPos(xx, yy);
            if (tile?.canMoveTo() && tile.team === this.team) {
              this.moveTo(xx, yy);
              nextAction = false;
            }
          }
          if (nextAction) {
            if (this.actionQueue.length > 0) {
              this.nextAction();
            } else {
              this.aiAction();
            }
          }
        }
        this.stateTime--;

        break;
      }
      case ENTITY_STATES.FLOAT: {
        if (this.stateTime === 0) {
          this.snapPosToGrid();
          this.aiAction();
        } else {
          if (this.stateTime === Math.floor(this.currentMoveDuration / 2)) {
            this.grid.removeEntity(this, this.gridX, this.gridY);
            this.gridX = this.moveTarGridX;
            this.gridY = this.moveTarGridY;
            this.grid.addEntity(this, this.gridX, this.gridY);
            this.grid.unClaimTile(this, this.gridX, this.gridY);
            const tile = this.grid.tileAtPos(this.gridX, this.gridY);
            this.tile = tile;
          }
          this.posX += this.moveXSpeed;
          this.posY += this.moveYSpeed;
          this.stateTime--;
        }
        break;
      }

      case ENTITY_STATES.WAIT: {
        if (this.stateTime <= 0) {
          if (this.actionQueue.length > 0) {
            this.nextAction();
          } else {
            this.aiAction();
          }
        } else {
          this.stateTime--;
        }
        break;
      }
      case ENTITY_STATES.STUN: {
        if (this.stateTime === 0) {
          this.actorEventQueue.push({
            type: 'endStun',
          });
          if (this.actionQueue.length > 0) {
            this.nextAction();
          } else {
            this.aiAction();
          }
        } else {
          this.stateTime--;
        }
        break;
      }
    }

    this.effectTick(tickCount);
  }

  effectTick(tickCount) {
    if (this.manager.bnEngine.actualAction) {
      if (this.undershirtCooldown > 0) {
        this.undershirtCooldown--;
      }
      if (this.tile.type === TILE_TYPE_IDS.LAVA && tickCount % 7 === 0) {
        this.takeDamage(1);
      }
      let heal = 0;
      if (tickCount % 9 === 0) {
        if (this.element === 'grass' && this.tile.type === TILE_TYPE_IDS.GRASS)
          heal += 1;
        heal += this.regen();
      }
      if (heal > 0) this.heal(heal);
    }
  }

  moveTo(tarX, tarY, { moveDuration } = {}) {
    this.moveTarX = tarX;
    this.moveTarY = tarY;
    this.lastGridX = this.gridX;
    this.lastGridY = this.gridY;
    this.state = ENTITY_STATES.MOVE;
    this.currentMoveDuration = moveDuration ?? this.moveDuration;
    this.stateTime = this.currentMoveDuration;
    this.grid.claimTile(this, tarX, tarY);
    this.moved = false;
  }

  floatTo(tarGridX, tarGridY, { moveDuration, checkFree } = {}) {
    if (checkFree) {
      const tile = this.grid.tileAtPos(tarGridX, tarGridY);
      if (!tile?.canMoveTo() || tile?.team !== this.team) {
        return;
      }
    }
    if (this.state === ENTITY_STATES.MOVE) {
      this.grid.unClaimTile(this, this.moveTarX, this.moveTarY);
    }

    this.moveTarGridX = tarGridX;
    this.moveTarGridY = tarGridY;
    this.lastGridX = this.gridX;
    this.lastGridY = this.gridY;
    this.tarPos = this.grid.tileMidPos(tarGridX, tarGridY);

    moveDuration = moveDuration || this.moveDuration;

    const yDiff = this.tarPos.y - this.posY;
    const xDiff = this.tarPos.x - this.posX;
    const rad = Math.atan2(yDiff, xDiff);
    const dist = Math.sqrt(Math.pow(yDiff, 2) + Math.pow(xDiff, 2));
    const speed = dist / moveDuration;
    this.moveXSpeed = Math.cos(rad) * speed;
    this.moveYSpeed = Math.sin(rad) * speed;
    this.state = ENTITY_STATES.FLOAT;
    this.stateTime = moveDuration;
    this.currentMoveDuration = moveDuration;
    this.grid.claimTile(this, tarGridX, tarGridY);
  }

  snapPosToGrid() {
    this.posX =
      this.gridX * this.manager.config.TILE_WIDTH +
      this.manager.config.TILE_WIDTH / 2;
    this.posY =
      this.gridY * this.manager.config.TILE_HEIGHT +
      this.manager.config.TILE_HEIGHT / 2;
  }

  aiWait(duration) {
    this.state = ENTITY_STATES.WAIT;
    this.stateTime = duration || this.waitDuration;
  }

  aiAction() {
    this.aiWait();
  }

  nextAction() {
    const action = this.actionQueue.shift();
    this.state = action.state;
    this.stateTime = action.stateTime;
    action.callback?.();
  }

  takeDamage(damage, { breaking, element } = {}) {
    if (this.blocking && !breaking) {
      return;
    }
    const startingHealth = this.health;
    if (element && COUNTER_ELEMENT[this.element] === element) {
      damage *= 2;
    }
    this.health -= damage;
    if (this.health <= 0) {
      if (startingHealth > 1 && this.hasUndershirt()) {
        this.health = 1;
        this.undershirtCooldown = 150;
        return;
      }
      this.die();
    }
  }

  heal(amount) {
    this.health += amount;
    if (this.health > this.maxHealth) {
      this.health = this.maxHealth;
    }
    this.manager.bnEngine.eventHandler?.({
      type: 'entityHeal',
      entityId: this.entityId,
      health: this.health,
    });
  }

  stun(duration) {
    if (!this.canGetStunned()) return;
    if (this.state === ENTITY_STATES.FLOAT) {
      this.actionQueue = [
        {
          state: this.state,
          stateTime: this.stateTime,
        },
      ];
    } else {
      this.actionQueue = [];
    }
    if (this.state === ENTITY_STATES.MOVE) {
      if (!this.moved) {
        this.grid.unClaimTile(this, this.moveTarX, this.moveTarY);
      }
    }

    this.state = ENTITY_STATES.STUN;
    this.stateTime = duration;
    this.actorEventQueue.push(
      {
        type: 'clearAll',
      },
      {
        type: 'startStun',
      },
    );
    this.manager.bnEngine.eventHandler?.({
      type: 'entityStun',
      entityId: this.entityId,
      duration,
    });
  }

  addBuff(buff) {
    this.buffs.push(buff);
  }

  setBlocking(blocking) {
    this.blocking = blocking;
  }

  die() {
    this.alive = false;
    this.grid.removeEntity(this, this.gridX, this.gridY);
  }

  canGetHit() {
    return this.alive;
  }

  isFloating() {
    return !!this.buffs.find(b => b.type === 'float');
  }

  canGetStunned() {
    return !this.buffs.find(b => b.type === 'stunBlock');
  }

  canSlip() {
    return this.element !== 'ice' && !this.isFloating();
  }

  hasUndershirt() {
    if (this.undershirtCooldown > 0) return false;
    return !!this.buffs.find(b => b.type === 'undershirt');
  }

  regen() {
    return this.buffs.reduce(
      (accu, cur) => (cur.type === 'regen' ? accu + cur.amount : accu),
      0,
    );
  }
}
