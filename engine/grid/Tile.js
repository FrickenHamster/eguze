export const TILE_TYPE_IDS = {
  NORMAL: 0,
  CRACKED: 1,
  BROKEN: 2,
  GRASS: 3,
  ICE: 4,
  LAVA: 5,
};

export const TILE_BASES = {
  [TILE_TYPE_IDS.NORMAL]: {
    movable: true,
  },
  [TILE_TYPE_IDS.CRACKED]: {
    movable: true,
  },
  [TILE_TYPE_IDS.BROKEN]: {
    movable: false,
  },
  [TILE_TYPE_IDS.GRASS]: {
    movable: true,
  },
  [TILE_TYPE_IDS.ICE]: {
    movable: true,
  },
  [TILE_TYPE_IDS.LAVA]: {
    movable: true,
  },
};

export default class Tile {
  constructor(grid, gridX, gridY, team) {
    this.grid = grid;
    this.gridX = gridX;
    this.gridY = gridY;
    this.team = team;

    this.permTeam = team;

    this.type = TILE_TYPE_IDS.NORMAL;
    this.typeBase = TILE_BASES[this.type];

    this.claimedBy = null;

    this.repairTime = 0;

    this.reset();
  }

  isClear({ excludeEntities } = {}) {
    if (!excludeEntities) return this.entities.length === 0;
    else
      return (
        this.entities.filter(e => !excludeEntities.includes(e)).length === 0
      );
  }

  canMoveTo({ float, excludeEntities } = {}) {
    return (
      (float || this.typeBase.movable) &&
      this.isClear({ excludeEntities }) &&
      !this.claimedBy
    );
  }

  isIntact() {
    return this.type !== TILE_TYPE_IDS.BROKEN;
  }

  addEntity(entity) {
    this.entities.push(entity);
  }

  removeEntity(entity) {
    const ind = this.entities.indexOf(entity);
    if (ind === -1) {
      console.log('removing nonexistant entity');
      return;
    }
    this.entities.splice(ind, 1);
    if (this.entities.length === 0) {
      if (this.type === TILE_TYPE_IDS.CRACKED) {
        this.setType(TILE_TYPE_IDS.BROKEN);
      }
    }
  }

  setType(type) {
    this.type = type;
    this.typeBase = TILE_BASES[this.type];

    if (type === TILE_TYPE_IDS.BROKEN) {
      this.repairTime = 300;
    }

    this.grid.actorQueue.push({
      gridX: this.gridX,
      gridY: this.gridY,
      type: 'changeType',
    });

    this.grid.tileChangeQueue.push({
      type,
      gridX: this.gridX,
      gridY: this.gridY,
    });
  }

  setTeam(team) {
    this.team = team;
    this.grid.tileChangeTeamQueue.push({
      gridX: this.gridX,
      gridY: this.gridY,
      team,
    });
  }

  changeBack(team) {
    if (this.team === team && this.team !== this.permTeam) {
      this.setTeam(3);
      this.changeTimer = 90;
      this.grid.actorQueue.push({
        type: 'changeTeam',
        tiles: [this],
        team: 3,
      });
    }
  }

  claim(entity) {
    this.claimedBy = entity;
  }

  unClaim(entity) {
    this.claimedBy = null;
  }

  logicStep() {
    if (this.team === 3) {
      if (this.changeTimer === 0) {
        this.setTeam(this.permTeam);
        this.grid.actorQueue.push({
          type: 'changeTeam',
          tiles: [this],
          team: this.team,
        });
      } else {
        this.changeTimer--;
      }
    }

    switch (this.type) {
      case TILE_TYPE_IDS.BROKEN: {
        if (this.repairTime === 0) {
          this.setType(TILE_TYPE_IDS.NORMAL);
        } else {
          this.repairTime--;
        }
        break;
      }
    }
  }

  reset() {
    this.type = TILE_TYPE_IDS.NORMAL;
    this.entities = [];
    this.claimedBy = null;
    this.team = this.permTeam;
  }
}
