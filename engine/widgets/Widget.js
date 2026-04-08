import { getWidgetBase } from './WidgetBase.js';
import Entity from '../entities/Entity.js';

export default class Widget extends Entity {
  constructor(manager, id, grid) {
    super(manager, grid);
    this.id = id;
  }

  spawn({
    gridX,
    gridY,
    team,
    entityId,
    widgetBaseId,
    ownerId,
    health,
    damage,
    healAmount,
    effects,
    targetEntityId,
  }) {
    this.widgetBase = getWidgetBase(widgetBaseId);
    super.spawn({
      gridX,
      gridY,
      team,
      entityId,
      element: this.widgetBase.element,
      health,
    });
    this.widgetBaseId = widgetBaseId;
    this.team = this.widgetBase.neutral ? 5 : team;
    this.ownerId = ownerId;
    this.health = health;
    this.maxHealth = health;

    this.attackCooldown = 70;
    this.damage = damage;
    this.healAmount = healAmount;
    this.effects = effects;

    this.targetEntityId = targetEntityId;

    if (this.widgetBase.blocking) {
      this.setBlocking(true);
    }

    this.snapPosToGrid();

    switch (this.widgetBase.type) {
      case 'timeBomb':
        this.attackCooldown = 90;
        break;
    }

    this.manager.bnEngine.eventHandler?.({
      type: 'spawnWidget',
      bulletId: this.id,
      gridX,
      gridY,
      ownerId,
      entityId,
      widgetBaseId,
      team: this.team,
    });
  }

  logicStep(props) {
    const { tickCount } = props;
    switch (this.widgetBase.type) {
      case 'sunken':
        if (this.manager.bnEngine.actualAction) {
          if (this.attackCooldown === 0) {
            const targetTile = this.grid.randomIntactTile(
              this.team === 0 ? 1 : 0,
            );
            if (targetTile) {
              this.manager.bnEngine.bulletManager.spawnBullet({
                gridX: targetTile.gridX,
                gridY: targetTile.gridY,
                team: this.team,
                bulletBaseId: 2,
                damage: this.damage,
              });
            } else {
              console.log('no target');
            }

            this.attackCooldown = 70;
          } else {
            this.attackCooldown--;
          }
        }
        break;

      case 'timeBomb': {
        if (this.manager.bnEngine.actualAction) {
          if (this.attackCooldown === 0) {
            this.trigger();
          } else {
            this.attackCooldown--;
          }
        }
        break;
      }
      case 'treeOfLife': {
        if (this.manager.bnEngine.actualAction) {
          if (tickCount % 60 === 0) {
            this.trigger();
          }
        }
        break;
      }
      case 'healTotem': {
        if (this.manager.bnEngine.actualAction) {
          if (tickCount % 7 === 0) {
            this.trigger();
          }
        }
      }
    }
    super.logicStep(props);
  }

  trigger() {
    const actualAction = this.manager.bnEngine.actualAction;
    switch (this.widgetBase.type) {
      case 'timeBomb': {
        if (this.manager.bnEngine.actualAction) {
          const entities = this.grid.teamTileEntities(this.team === 0 ? 1 : 0);
          for (const entity of entities) {
            entity.takeDamage(this.damage);
            for (const effect of this.effects) {
              switch (effect.type) {
                case 'stun':
                  entity.stun(effect.duration);
                  break;
              }
            }
          }
          this.die();
          this.manager.bnEngine.eventHandler?.({
            type: 'triggerWidget',
            widgetId: this.id,
          });
        }
        for (const tile of this.grid.teamTiles(this.team === 0 ? 1 : 0)) {
          this.grid.actorQueue.push({
            type: 'flash',
            gridX: tile.gridX,
            gridY: tile.gridY,
            duration: 12,
          });
        }
        break;
      }
      case 'treeOfLife': {
        this.manager.bnEngine.eventHandler?.({
          type: 'triggerWidget',
          widgetId: this.id,
        });
        for (let i = -1; i < 2; i++) {
          for (let j = -1; j < 2; j++) {
            const xx = this.gridX + i;
            const yy = this.gridY + j;

            this.grid.actorQueue.push({
              type: 'flash',
              gridX: xx,
              gridY: yy,
              color: 'green',
              duration: 20,
            });
            if (this.manager.bnEngine.actualAction) {
              const entities = this.grid.entitiesAtPos(xx, yy);
              for (const entity of entities) {
                if (entity !== this) entity.heal(this.healAmount);
              }
            }
          }
        }
        break;
      }
      case 'healTotem': {
        if (actualAction) {
          const entity =
            this.manager.bnEngine.entityManager.entityMap[this.targetEntityId];
          if (entity?.alive) {
            entity.heal(1);
          }
        }

        break;
      }
    }
  }

  snapPosToGrid() {
    this.posX =
      this.gridX * this.manager.config.TILE_WIDTH +
      this.manager.config.TILE_WIDTH / 2;
    this.posY =
      this.gridY * this.manager.config.TILE_HEIGHT +
      this.manager.config.TILE_HEIGHT / 2;
  }

  stun() {}

  die() {
    this.alive = false;
    this.active = false;
    this.grid.removeEntity(this, this.gridX, this.gridY);
    this.manager.widgetDied(this);
    this.manager.bnEngine.eventHandler?.({
      type: 'entityDie',
      entityId: this.entityId,
    });
  }

  reset() {
    this.alive = false;
    this.active = false;
  }
}
