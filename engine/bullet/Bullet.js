import { getBulletBase } from './BulletBase.js';
import { TILE_TYPE_IDS } from '../grid/Tile';
import { triggerAttack } from '../entities/Combat.js';

export class Bullet {
  constructor(manager, id, grid) {
    this.manager = manager;
    this.grid = grid;
    this.id = id;

    this.active = false;
  }

  spawn({
    gridX,
    gridY,
    team,
    bulletBaseId,
    hitEntities,
    damage,
    stunDuration,
    lifeDuration,
    moveDelay,
    effects,
    tileEffects,
    targetX,
    targetY,
    targetEntity,
    hitPattern,
    breaking,
    element,
  }) {
    this.gridX = gridX;
    this.gridY = gridY;
    this.team = team;
    this.bulletBase = getBulletBase(bulletBaseId);

    this.hitPattern = hitPattern || this.bulletBase.hitPattern;

    this.targetEntity = targetEntity;

    this.breaking = breaking;
    this.element = element;

    this.delayTime = this.bulletBase.delayTime;

    this.instanceTimer = this.bulletBase.instanceDelay;
    this.instanceCount = this.bulletBase.hitInstances;

    const dir = team === 0 ? 1 : -1;

    switch (this.bulletBase.type) {
      case 'tornado':
      case 'delayBullet':
      case 'bullet': {
        this.snapPosToGrid();
        this.posY -= 20;

        this.moveXSpeed =
          team === 0 ? this.bulletBase.speed : -this.bulletBase.speed;
        break;
      }
      case 'snare':
      case 'flame':
        this.snapPosToGrid();
        this.lifeTimer = this.bulletBase.lifeTime;
        break;
      case 'shockwave':
      case 'seeker': {
        this.moveDelay = moveDelay || this.bulletBase.moveDelay || 9;
        this.moveDelayTime = this.moveDelay;
        this.moveXSpeed = team === 0 ? 1 : -1;
        break;
      }
      case 'delaySingle': {
        this.triggerDelay = this.bulletBase.triggerDelay || 25;
        break;
      }
      case 'bomb': {
        this.tarX = (gridX + 0.5 + 3 * dir) * this.manager.config.TILE_WIDTH;
        this.snapPosToGrid();
        this.moveXSpeed =
          team === 0 ? this.bulletBase.speed : -this.bulletBase.speed;
        this.startX = this.posX;
        this.dist = this.tarX - this.startX;
        this.midX = this.startX + this.dist / 2;
        this.gridX += dir * 3;
        break;
      }
      case 'ball': {
        this.snapPosToGrid();
        this.basePosY = this.posY;
        this.targetX = targetX;
        this.targetY = targetY;
        this.tarX = (targetX + 0.5) * this.manager.config.TILE_WIDTH;
        this.tarY = (targetY + 0.5) * this.manager.config.TILE_HEIGHT;
        const rad = Math.atan2(this.tarY - this.posY, this.tarX - this.posX);
        this.moveXSpeed = this.bulletBase.speed * Math.cos(rad);
        this.moveYSpeed = this.bulletBase.speed * Math.sin(rad);
        this.startX = this.posX;
        this.dist = this.tarX - this.startX;
        this.midX = this.startX + this.dist / 2;
        break;
      }
      case 'boomer': {
        this.posX = (gridX + this.team) * this.manager.config.TILE_WIDTH;
        this.posY = (gridY + 0.5) * this.manager.config.TILE_HEIGHT;
        this.moveXSpeed =
          team === 0 ? this.bulletBase.speed : -this.bulletBase.speed;
        this.moveYSpeed = 0;
        this.mode = 0;
        break;
      }
      case 'blast': {
        this.snapPosToGrid();
        break;
      }
      case 'bubble': {
        this.moveXSpeed =
          (this.manager.config.TILE_WIDTH / this.bulletBase.moveDelay) * dir;
        this.snapPosToGrid();

        this.posX -= (dir * this.manager.config.TILE_WIDTH) / 2;
        this.moveDelayTime =
          this.bulletBase.moveDelay + this.bulletBase.moveDelay / 2 - 1;
        const tile = this.grid.tileAtPos(this.gridX, this.gridY);
        if (tile.type === TILE_TYPE_IDS.BROKEN) {
          this.deactivateOrHide();
        }
        break;
      }
    }

    this.hitEntities = hitEntities || [];

    this.damage = damage || 50;
    this.stunDuration = stunDuration;
    this.lifeDuration = lifeDuration;
    this.effects = effects || [];
    this.tileEffects = tileEffects || [];

    this.active = true;

    this.actorEventQueue = [];

    this.manager.bnEngine.eventHandler?.({
      type: 'spawnBullet',
      bulletId: this.id,
      gridX,
      gridY,
      bulletBaseId,
      damage,
      team,
      moveDelay: this.moveDelay,
    });
  }

  logicStep() {
    if (!this.active) return;

    switch (this.bulletBase.type) {
      case 'bullet': {
        this.posX += this.moveXSpeed;

        if (this.posX < 0 || this.posX > this.manager.config.TILE_WIDTH * 6)
          return this.deactivate();

        const gridX = Math.floor(this.posX / this.manager.config.TILE_WIDTH);
        this.gridX = gridX;

        break;
      }

      case 'delayBullet': {
        if (this.delayTime > 0) {
          this.delayTime--;
        } else {
          this.posX += this.moveXSpeed;

          if (this.posX < 0 || this.posX > this.manager.config.TILE_WIDTH * 6)
            return this.deactivate();

          const gridX = Math.floor(this.posX / this.manager.config.TILE_WIDTH);
          this.gridX = gridX;
        }
        break;
      }

      case 'shockwave': {
        if (this.manager.bnEngine.actualAction) {
          if (
            this.grid.tileAtPos(this.gridX, this.gridY).type ===
            TILE_TYPE_IDS.BROKEN
          ) {
            this.deactivate();
            return;
          }
        }

        this.moveDelay--;
        if (this.moveDelay === 0) {
          this.gridX += this.moveXSpeed;
          this.snapPosToGrid();
          if (this.gridX < 0 || this.gridX > 5) {
            this.deactivate();
            return;
          }
          this.moveDelay = this.moveDelayTime;

          this.effectTile(this.gridX, this.gridY);
        }
        break;
      }

      case 'seeker': {
        if (this.manager.bnEngine.actualAction) {
          if (
            this.grid.tileAtPos(this.gridX, this.gridY).type ===
            TILE_TYPE_IDS.BROKEN
          ) {
            this.deactivate();
            return;
          }
        }

        this.moveDelay--;
        if (this.moveDelay === 0) {
          this.gridX += this.moveXSpeed;
          if (this.gridY > this.targetEntity.gridY) {
            this.gridY--;
          } else if (this.gridY < this.targetEntity.gridY) {
            this.gridY++;
          }
          this.snapPosToGrid();
          if (this.gridX < 0 || this.gridX > 5) {
            this.deactivate();
            return;
          }
          this.moveDelay = this.moveDelayTime;
        }
        break;
      }

      case 'delaySingle': {
        if (this.triggerDelay === 0) {
          if (this.manager.bnEngine.actualAction) {
            this.trigger();
          }
        } else if (this.triggerDelay === -5) {
          if (this.manager.bnEngine.actualAction) {
            this.deactivate();
          }
        }
        this.triggerDelay--;
        break;
      }

      case 'bomb': {
        if (this.manager.bnEngine.actualAction) {
          if (Math.abs(this.posX - this.tarX) <= Math.abs(this.moveXSpeed)) {
            if (this.gridX <= 5 && this.gridX >= 0)
              this.hitAll(this.gridX, this.gridY, true);
            this.deactivate();
          }
        } else {
          if (Math.abs(this.posX - this.tarX) <= Math.abs(this.moveXSpeed)) {
            this.actorEventQueue.push({
              type: 'hide',
            });
          }
        }
        this.posX += this.moveXSpeed;

        this.posY = (this.gridY + 0.5) * this.manager.config.TILE_HEIGHT;
        const dd = (this.posX - this.midX) / (this.midX - this.startX);
        this.posY -= (1 - dd * dd) * 150;
        break;
      }

      case 'ball': {
        if (this.manager.bnEngine.actualAction) {
          if (Math.abs(this.posX - this.tarX) <= Math.abs(this.moveXSpeed)) {
            this.hitAll(this.targetX, this.targetY);
            this.deactivate();
          }
        } else {
          if (Math.abs(this.posX - this.tarX) <= Math.abs(this.moveXSpeed)) {
            this.actorEventQueue.push({
              type: 'hide',
            });
          }
        }
        this.posX += this.moveXSpeed;

        this.basePosY += this.moveYSpeed;
        const dd = (this.posX - this.midX) / (this.midX - this.startX);
        this.posY = this.basePosY - (1 - dd * dd) * 150;
        break;
      }

      case 'boomer': {
        this.posX += this.moveXSpeed;
        this.posY += this.moveYSpeed;
        const gridX = Math.floor(this.posX / this.manager.config.TILE_WIDTH);
        const gridY = Math.floor(this.posY / this.manager.config.TILE_HEIGHT);
        this.gridX = gridX;
        this.gridY = gridY;
        if (this.team === 0) {
          switch (this.mode) {
            case 0:
              if (this.posX >= 5.5 * this.manager.config.TILE_WIDTH) {
                this.mode = 1;
                this.moveXSpeed = 0;
                this.moveYSpeed = -this.bulletBase.speed;
                this.posX = Math.floor(5.5 * this.manager.config.TILE_WIDTH);
              }
              break;
            case 1:
              if (this.posY <= 0.5 * this.manager.config.TILE_HEIGHT) {
                this.mode = 2;
                this.moveXSpeed = -this.bulletBase.speed;
                this.moveYSpeed = 0;
                this.posY = Math.floor(0.5 * this.manager.config.TILE_HEIGHT);
              }
              break;
            case 2:
              if (this.posX <= -50) {
                this.deactivateOrHide();
              }
              break;
          }
        } else {
          switch (this.mode) {
            case 0:
              if (this.posX <= 0.5 * this.manager.config.TILE_WIDTH) {
                this.mode = 1;
                this.moveXSpeed = 0;
                this.moveYSpeed = -this.bulletBase.speed;
                this.posX = Math.floor(0.5 * this.manager.config.TILE_WIDTH);
              }
              break;
            case 1:
              if (this.posY <= 0.5 * this.manager.config.TILE_HEIGHT) {
                this.mode = 2;
                this.moveXSpeed = this.bulletBase.speed;
                this.moveYSpeed = 0;
                this.posY = Math.floor(0.5 * this.manager.config.TILE_HEIGHT);
              }
              break;
            case 2:
              if (this.posX >= 6 * this.manager.config.TILE_WIDTH + 50) {
                this.deactivateOrHide();
              }
              break;
          }
        }
        break;
      }
      case 'blast': {
        if (this.lifeDuration <= 0) {
          for (const tileEffect of this.tileEffects) {
            switch (tileEffect.type) {
              case 'typeChange': {
                this.manager.bnEngine.grid.setTileType(
                  this.gridX,
                  this.gridY,
                  tileEffect.tileType,
                );
                break;
              }
            }
          }
          this.deactivateOrHide();
        } else {
          this.lifeDuration--;
        }
        break;
      }
      case 'bubble': {
        if (this.moveDelayTime === 0) {
          const dir = this.team === 0 ? 1 : -1;
          this.gridX += dir;
          if (this.gridX < 0 || this.gridX > 5) {
            this.deactivateOrHide();
            return;
          }
          const tile = this.grid.tileAtPos(this.gridX, this.gridY);
          if (tile.type === TILE_TYPE_IDS.BROKEN) {
            this.deactivateOrHide();
          }

          this.snapPosToGrid();
          this.moveDelayTime = this.bulletBase.moveDelay - 1;
        } else {
          this.posX += this.moveXSpeed;

          this.moveDelayTime--;
        }
        break;
      }
      case 'tornado': {
        if (this.instanceTimer === 0) {
          triggerAttack(this.grid, this.gridX, this.gridY, {
            team: this.team,
            damage: this.damage,
            hitAniKey: 'bullet-impact-2',
            dontDamage: !this.manager.bnEngine.actualAction,
          });
          this.instanceCount--;
          if (this.instanceCount === 0) {
            this.deactivate();
          } else {
            this.instanceTimer = this.bulletBase.instanceDelay;
          }
        } else {
          this.instanceTimer--;
        }
        break;
      }
      case 'snare':
      case 'flame': {
        if (this.lifeTimer <= 0) {
          this.deactivate();
        } else {
          this.lifeTimer--;
        }
        break;
      }
    }

    if (this.manager.bnEngine.actualAction) {
      if (this.bulletBase.constantHit) {
        const entities = this.grid.entitiesAtPos(this.gridX, this.gridY);
        let hit = false;
        for (const entity of entities) {
          if (entity.team !== this.team) {
            hit = true;
            break;
          }
        }
        if (hit) {
          this.hitAll(this.gridX, this.gridY);
          if (this.bulletBase.dieAfterHit || this.bulletBase.oneHit) {
            this.deactivate();
          }
        }
      }
    }
  }

  trigger() {
    switch (this.bulletBase.type) {
      case 'delaySingle':
        if (this.manager.bnEngine.actualAction) {
          this.hitAll(this.gridX, this.gridY);
        }
        break;
    }
    this.manager.bnEngine.eventHandler?.({
      type: 'triggerBullet',
      bulletId: this.id,
    });
    this.actorEventQueue.push({
      type: 'trigger',
    });
  }

  deactivateOrHide() {
    if (this.manager.bnEngine.actualAction) {
      this.deactivate();
    } else {
      this.actorEventQueue.push({
        type: 'hide',
      });
    }
  }

  hitAll(gridX, gridY, flash) {
    const hitPos = [{ gridX, gridY }];
    const dir = this.team === 0 ? 1 : -1;
    switch (this.hitPattern) {
      case 'cross':
        hitPos.push({
          gridX: gridX + 1,
          gridY,
        });
        hitPos.push({
          gridX: gridX - 1,
          gridY,
        });
        hitPos.push({
          gridX,
          gridY: gridY + 1,
        });
        hitPos.push({
          gridX,
          gridY: gridY - 1,
        });
        break;
      case 'shotgun':
        hitPos.push({ gridX: gridX + dir, gridY });
        break;
    }

    for (const pos of hitPos) {
      const entities = this.grid.entitiesAtPos(pos.gridX, pos.gridY);

      const tile = this.grid.tileAtPos(pos.gridX, pos.gridY);
      if (!tile) continue;

      for (const tileEffect of this.tileEffects) {
        switch (tileEffect.type) {
          case 'typeChange': {
            if (
              tileEffect.tileType === TILE_TYPE_IDS.BROKEN &&
              !this.manager.bnEngine.grid.tileMovable(
                tile.gridX,
                tile.gridY,
                -1,
              )
            )
              continue;
            this.manager.bnEngine.grid.setTileType(
              tile.gridX,
              tile.gridY,
              tileEffect.tileType,
            );
            break;
          }
        }
      }

      if (tile && flash) {
        this.grid.actorQueue.push({
          type: 'flash',
          gridX: pos.gridX,
          gridY: pos.gridY,
          duration: 12,
        });
      }

      for (const entity of entities) {
        if (
          entity.team !== this.team &&
          this.hitEntities.indexOf(entity) === -1
        ) {
          entity.takeDamage(this.damage, {
            breaking: this.breaking,
            element: this.element,
          });

          for (const effect of this.effects) {
            switch (effect.type) {
              case 'stun':
                entity.stun(effect.duration);
                break;
            }
          }
          this.hitEntities.push(entity);
          if (this.bulletBase.oneHit) {
            return;
          }
        }
      }
    }
  }

  effectTile(gridX, gridY) {
    for (const tileEffect of this.tileEffects) {
      switch (tileEffect.type) {
        case 'typeChange': {
          if (tileEffect.tileType === TILE_TYPE_IDS.CRACKED) {
            const tile = this.manager.bnEngine.grid.tileAtPos(gridX, gridY);
            if (tile.type === TILE_TYPE_IDS.BROKEN) {
              continue;
            }
          }

          this.manager.bnEngine.grid.setTileType(
            gridX,
            gridY,
            tileEffect.tileType,
          );
          break;
        }
      }
    }
  }

  deactivate() {
    this.active = false;
    this.manager.bulletDeactivated(this);
    this.manager.bnEngine.eventHandler?.({
      type: 'deactivateBullet',
      bulletId: this.id,
    });
  }

  reset() {
    this.active = false;
  }

  snapPosToGrid() {
    this.posX =
      this.gridX * this.manager.config.TILE_WIDTH +
      this.manager.config.TILE_WIDTH / 2;
    this.posY =
      this.gridY * this.manager.config.TILE_HEIGHT +
      this.manager.config.TILE_HEIGHT / 2;
  }
}
