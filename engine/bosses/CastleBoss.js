import Boss from './Boss.js';
import { ENTITY_STATES } from '../entities/Entity.js';
import { weightedRandom } from '../utils/random.js';
import { TILE_TYPE_IDS } from '../grid/Tile.js';

export default class CastleBoss extends Boss {
  constructor(manager, grid) {
    super(manager, grid);
  }

  spawn(props) {
    props.gridX = 5;
    props.gridY = 1;
    super.spawn(props);

    this.manager.bnEngine.widgetManager.spawnWidget({
      gridX: 4,
      gridY: 0,
      widgetBaseId: 120,
      team: this.team,
      health: 20,
    });
    this.manager.bnEngine.widgetManager.spawnWidget({
      gridX: 4,
      gridY: 1,
      widgetBaseId: 120,
      team: this.team,
      health: 20,
    });
    this.manager.bnEngine.widgetManager.spawnWidget({
      gridX: 4,
      gridY: 2,
      widgetBaseId: 120,
      team: this.team,
      health: 20,
    });

    this.aiMoveCount = 3;
    this.aiState = 0;
    this.moveDuration = 20;

    this.fireTimer = 60;
    this.aiAction();

    this.moveYDir = 1;
  }

  logicStep(props) {
    if (!this.alive) return;

    switch (this.state) {
    }
    if (this.fireTimer <= 0) {
      const gridY = Math.floor(Math.random() * 3);
      this.manager.bnEngine.bulletManager.spawnBullet({
        gridX: 3,
        gridY,
        team: this.team,
        bulletBaseId: 90,
        damage: 20 * this.bossBase.damageMod,
      });
      this.fireTimer = 60;
    } else {
      this.fireTimer--;
    }

    super.logicStep(props);
  }

  aiAction() {
    const targetTile = this.grid.tileAtPos(
      this.gridX,
      this.gridY + this.moveYDir,
    );
    if (targetTile && targetTile.team === this.team && targetTile.canMoveTo()) {
      this.floatTo(targetTile.gridX, targetTile.gridY);
    } else {
      this.moveYDir = -this.moveYDir;
      this.aiWait(5);
    }
  }
}
