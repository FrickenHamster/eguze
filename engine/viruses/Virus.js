import { getVirusBase } from './VirusBase.js';
import Entity, { ENTITY_STATES } from '../entities/Entity.js';

export const VIRUS_STATES = {
  IDLE: 0,
  MOVING: 1,
  ATTACKING: 2,
  WAIT: 3,
  STUN: 4,
};

export default class Virus extends Entity {
  constructor(manager, id, grid) {
    super(manager, grid);
    this.id = id;
  }

  activate() {
    this.active = true;
  }

  spawn({ gridX, gridY, team, type, virusBaseId, entityId }) {
    this.virusBase = getVirusBase(virusBaseId);

    super.spawn({
      gridX,
      gridY,
      team,
      entityId,
      element: this.virusBase.element,
      health: this.virusBase.health,
      moveDuration: this.virusBase.moveDelay,
      waitDuration: this.virusBase.waitDuration,
    });

    this.type = type;

    /*switch (this.virusBase.type) {
      case 'met':
        this.hasTotem = false;
        break;
      case 'bunny': {
        this.aiMoveCount = 4;
        break;
      }
    }*/

    this.aiWait();

    this.snapPosToGrid();
  }
  snapPosToGrid() {
    this.posX =
      this.gridX * this.manager.config.TILE_WIDTH +
      this.manager.config.TILE_WIDTH / 2;
    this.posY =
      this.gridY * this.manager.config.TILE_HEIGHT +
      this.manager.config.TILE_HEIGHT / 2;
  }

  die() {
    this.alive = false;
    this.grid.removeEntity(this, this.gridX, this.gridY);
    this.manager.virusDied(this);
  }

  attack() {
    this.state = VIRUS_STATES.ATTACKING;
    this.stateTime = this.virusBase.attackDuration;
    this.actorEventQueue.push(
      {
        type: 'startAttack',
      },
      {
        type: 'showAttackAni',
        aniKey: 'battering-ram',
      },
      {
        type: 'startAttackAni',
      },
    );
  }

  aiWait(duration) {
    this.state = ENTITY_STATES.WAIT;
    this.stateTime = duration || this.virusBase.aiWaitDuration;
  }

  gainTotem() {
    this.aiWait();
    this.hasTotem = true;
  }

  aiAction() {
    switch (this.virusBase.type) {
      case 'met':
        this.metAiAction();
        break;
      case 'bunny':
        this.bunnyAiAction();

        break;
    }
  }

  bunnyAiAction() {
    if (this.state !== ENTITY_STATES.WAIT) {
      return this.aiWait();
    }
    this.aiMoveCount--;

    if (this.aiMoveCount === 0) {
      const navi = this.manager.bnEngine.naviManager.activeNavis[0];

      let tile = this.grid.randomFreeTileInRow(this.team, navi.gridY);
      if (!tile) {
        tile = this.grid.randomFreeTile(this.team);
      }
      if (tile) {
        this.moveTo(tile.gridX, tile.gridY);
        this.actionQueue = [
          {
            state: VIRUS_STATES.ATTACKING,
            stateTime: this.virusBase.attackDuration,
            callback: () =>
              this.actorEventQueue.push({
                type: 'startAttack',
              }),
          },
        ];
      } else {
        this.attack();
      }
    } else {
      const tile = this.grid.randomFreeTile(this.team);
      if (tile) {
        this.moveTo(tile.gridX, tile.gridY);
      }
    }
  }

  metAiAction() {
    if (!this.hasTotem) return;
    if (this.state !== ENTITY_STATES.WAIT) {
      return this.aiWait();
    }

    const navi = this.manager.bnEngine.naviManager.activeNavis[0];
    if (navi.gridY > this.gridY) {
      if (this.grid.tileMovable(this.gridX, this.gridY + 1, this.team))
        this.moveTo(this.gridX, this.gridY + 1);
      else this.attack();
    } else if (navi.gridY < this.gridY) {
      if (this.grid.tileMovable(this.gridX, this.gridY - 1, this.team))
        this.moveTo(this.gridX, this.gridY - 1);
      else this.attack();
    } else {
      this.attack();
    }
  }

  logicStep(props) {
    switch (this.state) {
      case VIRUS_STATES.IDLE: {
        break;
      }
      case VIRUS_STATES.ATTACKING: {
        if (
          this.virusBase.attackDuration - this.stateTime ===
          this.virusBase.attackFrame
        ) {
          switch (this.virusBase.type) {
            case 'met':
              this.manager.bnEngine.bulletManager.spawnBullet({
                gridX: this.gridX - 1,
                gridY: this.gridY,
                type: 'shockwave',
                team: this.team,
                bulletBaseId: 0,
                damage: this.virusBase.attackDamage,
              });
              break;
            case 'bunny':
              this.manager.bnEngine.bulletManager.spawnBullet({
                gridX: this.gridX - 1,
                gridY: this.gridY,
                type: 'bullet',
                team: this.team,
                bulletBaseId: 1,
                damage: this.virusBase.attackDamage,
                effects: [{ type: 'stun', duration: 20 }],
              });
              break;
          }
        }

        if (this.stateTime === 0) {
          this.actorEventQueue.push({
            type: 'endAttack',
          });
          switch (this.virusBase.type) {
            case 'met':
              this.manager.yieldTotem(this);

              break;
            case 'bunny':
              this.aiMoveCount = 4;
              this.aiWait();
              break;
          }
        }

        this.stateTime--;
        break;
      }
    }
    super.logicStep(props);
  }
}
