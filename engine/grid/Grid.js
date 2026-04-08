import Tile from './Tile.js';

export default class Grid {
  constructor(bnEngine) {
    this.bnEngine = bnEngine;
  }

  init({ width, height }) {
    this.width = width;
    this.height = height;

    this.tiles = [];
    for (let i = 0; i < this.height; i++) {
      for (let j = 0; j < this.width; j++) {
        const team = j < 3 ? 0 : 1;
        const tile = new Tile(this, j, i, team);
        this.tiles[i * this.width + j] = tile;
      }
    }

    this.actorQueue = [];
    this.tileChangeQueue = [];
    this.tileChangeTeamQueue = [];

    this.stealTimers = [-1, -1];
  }

  reset() {
    for (const tile of this.tiles) {
      tile.reset();
    }
  }

  addEntity(entity, gridX, gridY) {
    const tile = this.tiles[gridY * this.width + gridX];
    tile.addEntity(entity);
  }
  removeEntity(entity, gridX, gridY) {
    const tile = this.tiles[gridY * this.width + gridX];
    tile.removeEntity(entity);
  }

  tileIsClear(gridX, gridY) {
    if (gridX < 0 || gridX >= this.width || gridY < 0 || gridY >= this.height)
      return false;
    const tile = this.tileAtPos(gridX, gridY);
    return tile.isClear();
  }

  tileMovable(gridX, gridY, team, { float } = {}) {
    if (gridX < 0 || gridX >= this.width || gridY < 0 || gridY >= this.height)
      return false;
    const tile = this.tileAtPos(gridX, gridY);
    return tile.canMoveTo({ float }) && (tile.team === team || team === -1);
  }

  claimTile(entity, gridX, gridY) {
    if (gridX < 0 || gridX >= this.width || gridY < 0 || gridY >= this.height)
      return false;
    const tile = this.tileAtPos(gridX, gridY);
    tile.claim(entity);
  }

  unClaimTile(entity, gridX, gridY) {
    if (gridX < 0 || gridX >= this.width || gridY < 0 || gridY >= this.height)
      return false;
    const tile = this.tileAtPos(gridX, gridY);
    tile.unClaim(entity);
  }

  tileAtPos(gridX, gridY) {
    if (gridX < 0 || gridX >= this.width || gridY < 0 || gridY >= this.height)
      return;
    return this.tiles[gridY * this.width + gridX];
  }

  entitiesAtPos(gridX, gridY) {
    const tile = this.tileAtPos(gridX, gridY);
    if (!tile) return [];
    return tile.entities;
  }

  entitiesInBlock(x, y, width, height) {
    const tiles = [];
    for (let i = 0; i < height; i++) {
      for (let j = 0; j < width; j++) {
        const gx = x + j;
        const gy = y + i;
        const tile = this.tileAtPos(gx, gy);
        if (tile) tiles.push(tile);
      }
    }
    return tiles.flatMap(t => t.entities);
  }

  teamTiles(team) {
    return this.tiles.filter(t => t.team === team);
  }

  teamTileEntities(team, anyEntityTeam) {
    return this.tiles
      .filter(t => t.team === team)
      .flatMap(t => t.entities)
      .filter(e => anyEntityTeam || e.team === team);
  }

  setTileType(gridX, gridY, type) {
    const tile = this.tileAtPos(gridX, gridY);
    if (tile) {
      tile.setType(type);
    }
  }

  firstTeamColTiles(team, canMoveTo) {
    if (team === 1) {
      for (let i = 0; i < 6; i++) {
        const selectedTiles = [];
        let found = false;
        for (let j = 0; j < 3; j++) {
          const tile = this.tileAtPos(i, j);
          selectedTiles.push(tile);
          if (tile.team === team && (!canMoveTo || tile.canMoveTo())) {
            found = true;
          }
        }
        if (found) {
          return selectedTiles;
        }
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const selectedTiles = [];
        let found = false;
        for (let j = 0; j < 3; j++) {
          const tile = this.tileAtPos(i, j);
          selectedTiles.push(tile);
          if (tile.team === team) {
            found = true;
          }
        }
        if (found) {
          return selectedTiles;
        }
      }
    }
  }

  stealTiles(tiles, team) {
    for (const tile of tiles) {
      if (tile) {
        tile.setTeam(team);
      }
    }
    this.stealTimers[team] = 150;

    this.actorQueue.push({
      type: 'changeTeam',
      tiles,
      team,
    });
  }

  changeTilesTeam(changeData) {
    for (const change of changeData) {
      const tile = this.tileAtPos(change.gridX, change.gridY);
      tile.setTeam(change.team);
      this.actorQueue.push({
        type: 'changeTeam',
        tiles: [tile],
        team: change.team,
      });
    }
  }

  freeTiles(team) {
    return this.tiles.filter(t => t.team === team && t.canMoveTo());
  }

  randomFreeTile(team) {
    const tiles = this.tiles.filter(t => t.team === team && t.canMoveTo());
    if (tiles.length === 0) return;

    const n = Math.floor(Math.random() * tiles.length);
    return tiles[n];
  }

  randomFreeTileInRow(team, row) {
    const tiles = this.tiles.filter(
      t => t.gridY === row && t.team === team && t.canMoveTo(),
    );
    if (tiles.length === 0) return;

    const n = Math.floor(Math.random() * tiles.length);
    return tiles[n];
  }

  randomFreeFrontTile(team) {
    const tiles = this.firstTeamColTiles(team, true);
    const n = Math.floor(Math.random() * tiles.length);

    return tiles[n];
  }

  randomIntactTile(team) {
    const tiles = this.tiles.filter(t => t.team === team && t.isIntact());
    if (tiles.length === 0) return;

    const n = Math.floor(Math.random() * tiles.length);
    return tiles[n];
  }

  randomTiles(count, team) {
    const tt = this.teamTiles(team);
    const res = [];
    for (let i = 0; i < count; i++) {
      if (tt.length === 0) break;
      const n = Math.floor(Math.random() * tt.length);
      res.push(tt[n]);
      tt.splice(n, 1);
    }

    return res;
  }

  scanEntity(gridX, gridY, dir, ignoreTeam) {
    let gx = gridX;
    while (gx < this.width && gx >= 0) {
      const tile = this.tileAtPos(gx, gridY);
      for (const entity of tile.entities) {
        if (!entity.canGetHit()) {
          continue;
        }
        if (ignoreTeam !== undefined) {
          if (entity.team !== ignoreTeam) {
            return entity;
          }
        } else {
          return entity;
        }
      }
      gx += dir;
    }
  }

  canRevert(team) {
    for (const tile of this.tiles) {
      if (tile.team !== tile.permTeam && tile.team === team) {
        for (const entity of tile.entities) {
          if (entity.team === team) {
            return false;
          }
        }
      }
    }
    return true;
  }

  tileMidPos(gridX, gridY) {
    return {
      x:
        gridX * this.bnEngine.config.TILE_WIDTH +
        this.bnEngine.config.TILE_WIDTH * 0.5,
      y:
        gridY * this.bnEngine.config.TILE_HEIGHT +
        this.bnEngine.config.TILE_HEIGHT * 0.5,
    };
  }

  logicStep() {
    for (let i = 0; i < 2; i++) {
      if (this.stealTimers[i] === -1) continue;
      if (this.stealTimers[i] === 0) {
        if (this.canRevert(i)) {
          for (const tile of this.tiles) {
            tile.changeBack(i);
          }
          this.stealTimers[i] = -1;
        }
      } else {
        this.stealTimers[i]--;
      }
    }

    for (const tile of this.tiles) {
      tile.logicStep();
    }

    this.processQueues();
  }

  processQueues() {
    if (this.tileChangeQueue.length > 0) {
      this.bnEngine.eventHandler?.({
        type: 'changeTilesType',
        tiles: this.tileChangeQueue,
      });
      this.tileChangeQueue = [];
    }
    if (this.tileChangeTeamQueue.length > 0) {
      this.bnEngine.eventHandler?.({
        type: 'changeTilesTeam',
        tiles: this.tileChangeTeamQueue,
      });
      this.tileChangeTeamQueue = [];
    }
  }
}
