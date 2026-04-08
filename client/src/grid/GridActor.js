import TileActor from './TileActor.js';
import { Container } from 'pixi.js';
import { GRID_HEIGHT, GRID_WIDTH } from '#config/gridConstants';

export default class GridActor {
  constructor(gameWorld, layer, grid) {
    this.gameWorld = gameWorld;
    this.container = new Container();
    this.grid = grid;

    this.tileLayer = new Container();
    this.container.addChild(this.tileLayer);

    this.entityLayer = new Container();
    this.container.addChild(this.entityLayer);

    layer.addChild(this.container);

    this.tiles = [];
    for (let i = 0; i < GRID_HEIGHT; i++) {
      for (let j = 0; j < GRID_WIDTH; j++) {
        const tile = new TileActor(this, this.tileLayer);
        this.tiles[i * 6 + j] = tile;
      }
    }

    this.yContainers = [];
    this.topYContainers = [];
    for (let i = 0; i < GRID_HEIGHT; i++) {
      this.yContainers[i] = new Container();
      this.topYContainers[i] = new Container();
      this.entityLayer.addChild(this.yContainers[i]);
      this.entityLayer.addChild(this.topYContainers[i]);
    }
  }

  spawn() {
    for (let i = 0; i < GRID_HEIGHT; i++) {
      for (let j = 0; j < GRID_WIDTH; j++) {
        const tile = this.tiles[i * GRID_WIDTH + j];
        const gx = this.gameWorld.selfTeam === 0 ? j : 5 - j;
        tile.spawn(j, i, this.grid.tileAtPos(gx, i));
      }
    }
  }

  tileActorAtPos(gridX, gridY) {
    if (this.gameWorld.selfTeam !== 0) gridX = 5 - gridX;
    return this.tiles[gridY * GRID_WIDTH + gridX];
  }

  updateActorContainer(container, gridY) {
    this.yContainers[gridY].addChild(container);
  }
  updateActorTopContainer(container, gridY) {
    this.topYContainers[gridY].addChild(container);
  }

  logicStep(props) {
    let actorEvent = this.grid.actorQueue.shift();
    while (actorEvent) {
      switch (actorEvent.type) {
        case 'changeTeam': {
          for (const tile of actorEvent.tiles) {
            const actor = this.tileActorAtPos(tile.gridX, tile.gridY);
            actor.changeTeam(actorEvent.team);
          }
          break;
        }

        case 'changeType': {
          this.tileActorAtPos(actorEvent.gridX, actorEvent.gridY).redraw();
          break;
        }

        case 'flash': {
          this.tileActorAtPos(actorEvent.gridX, actorEvent.gridY)?.showFlash(
            actorEvent.duration,
            actorEvent.color,
          );
          break;
        }

        case 'bulletHit':
          this.gameWorld.effectManager.spawnBulletImpactEffect({
            ...actorEvent,
          });
          break;
      }
      actorEvent = this.grid.actorQueue.shift();
    }

    for (const tileActor of this.tiles) {
      tileActor.logicStep(props);
    }
  }

  reset() {
    for (const tileActor of this.tiles) {
      tileActor.reset();
    }
  }
}
