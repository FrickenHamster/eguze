import { ChipFolder } from '../chips/ChipFolder.js';
import { getChipBase } from '../chips/ChipBase.js';
import { TILE_TYPE_IDS } from '../grid/Tile.js';
import Entity, { ENTITY_STATES } from '../entities/Entity.js';
import { triggerAttack } from '../entities/Combat.js';

export const NAVI_STATES = {
  IDLE: 0,
  BUSTER: 200,
  CHIP: 300,
  SWORD: 1000,
  FLAMETHROWER: 1001,
  ZAP_RING: 1002,
  MINIGUN: 1003,
  TORNADO: 1004,
  LASER: 1005,
};
export default class Navi extends Entity {
  constructor(manager, id, grid) {
    super(manager, grid);

    this.id = id;

    this.active = false;

    this.chipFolder = new ChipFolder(manager.config);
  }

  activate({ ownerId, chips, randomizeChips, online }) {
    this.ownerId = ownerId;
    this.active = true;

    if (randomizeChips) this.chipFolder.generateRandomFolder();
    else this.chipFolder.setChips(chips || []);

    if (!online) {
      this.chipFolder.randomizeFolder();
      this.chipFolder.drawHand();
    }
  }

  spawn({ gridX, gridY, team, entityId, naviData = {} }) {
    const {
      health,
      maxHealth,
      busterPower,
      chargeSpeed,
      buffs,
      chargeType,
      chargeDamage,
      chargeBaseTime,
      moveSpeed,
    } = naviData;

    super.spawn({
      gridX,
      gridY,
      team,
      entityId,
      health: health ?? 300,
      maxHealth: maxHealth ?? 300,
    });

    this.snapPosToGrid();

    this.state = NAVI_STATES.IDLE;
    this.moveSpeed = moveSpeed;
    this.moveDuration = Math.max(
      2,
      Math.min(10, Math.floor(15 - (15 * (moveSpeed ?? 0)) / 100)),
    );

    this.busterPower = busterPower || 1;

    this.charge = 0;
    this.charging = false;
    this.chargeBaseTime = chargeBaseTime ?? 42;
    this.chargeMax = this.chargeBaseTime - (chargeSpeed || 0) * 2;
    this.chargeDamage = chargeDamage ?? this.busterPower * 10;

    for (const buff of buffs || []) {
      this.addBuff(buff);
    }

    this.chargeType = chargeType || 'normal';

    this.busterKeyHeld = false;
  }

  moveTo(tarX, tarY, force) {
    if (this.state !== NAVI_STATES.IDLE && !force) return;
    if (
      !this.grid.tileMovable(tarX, tarY, this.team, {
        float: this.isFloating,
      }) &&
      !force
    )
      return;
    super.moveTo(tarX, tarY);
    this.manager.bnEngine.eventHandler?.({
      type: 'naviMoveTo',
      naviId: this.id,
      gridX: tarX,
      gridY: tarY,
    });
    return true;
  }

  fireBuster() {
    if (this.state !== NAVI_STATES.IDLE) {
      this.queuedAction = 'buster';
      return;
    }
    if (this.charge >= this.chargeMax) {
      this.chargeShot();
    } else {
      this.busterShot();
    }
  }

  busterShot() {
    const dir = this.team === 0 ? 1 : -1;
    const hit = this.grid.scanEntity(this.gridX + dir, this.gridY, dir);
    if (this.manager.bnEngine.actualAction) {
      this.endCharge();

      if (hit) {
        hit.takeDamage(this.busterPower);
      }
      this.manager.bnEngine.eventHandler?.({
        type: 'shootBuster',
        naviId: this.id,
      });
    }
    this.state = NAVI_STATES.BUSTER;
    this.stateTime = 3;
    this.actorEventQueue.push({
      type: 'startBuster',
    });
    this.actorEventQueue.push(
      {
        type: 'startWindup',
        aniKey: 'psa-dagger',
      },
      {
        type: 'startAttack',
      },
    );
    if (hit) {
      this.actorEventQueue.push({
        type: 'hitEffect',
        gridX: hit.gridX,
        gridY: hit.gridY,
      });
    }
  }

  chargeShot() {
    const dir = this.team === 0 ? 1 : -1;

    switch (this.chargeType) {
      case 'normal':
        if (this.manager.bnEngine.actualAction) {
          const hit = this.grid.scanEntity(this.gridX + dir, this.gridY, dir);
          if (hit) {
            hit.takeDamage(this.busterPower * 10);
          }
          this.state = NAVI_STATES.BUSTER;
          this.stateTime = 3;
          this.manager.bnEngine.eventHandler?.({
            type: 'shootChargeShot',
            naviId: this.id,
          });
        }
        this.actorEventQueue.push({
          type: 'startBuster',
        });
        break;

      case 'bubble':
        if (this.manager.bnEngine.actualAction) {
          const hit = this.grid.scanEntity(this.gridX + dir, this.gridY, dir);
          if (hit) {
            const targetTiles = [];

            targetTiles.push({ x: hit.gridX, y: hit.gridY });
            targetTiles.push({ x: hit.gridX + 1, y: hit.gridY });

            this.triggerAttack(hit.gridX, hit.gridY, {
              hitPattern: 'shotgun',
              element: 'water',
              damage: this.busterPower * 10,
            });
          }
        }
        break;

      case 'sword': {
        if (this.manager.bnEngine.actualAction) {
          this.startSwordAttack(this.chargeDamage);
        }
        break;
      }

      case 'flamethrower': {
        if (this.manager.bnEngine.actualAction) {
          this.startFlameThrower(this.chargeDamage);
        }
        break;
      }

      case 'zapRing': {
        this.startZapRing(this.chargeDamage);
        break;
      }

      case 'minigun': {
        this.startMinigun(this.chargeDamage);
        break;
      }

      case 'tornado': {
        this.startTornado(this.chargeDamage);
        break;
      }

      case 'laser': {
        this.startLaser(this.chargeDamage);
        break;
      }
    }
    this.endCharge();
  }

  startCharging() {
    if (this.charging) return;
    this.charging = true;
    this.charge = 0;

    this.manager.bnEngine.eventHandler?.({
      type: 'startCharge',
      naviId: this.id,
    });
    this.actorEventQueue.push({
      type: 'startCharge',
    });
  }

  endCharge() {
    this.charging = 0;
    this.charge = 0;
    this.actorEventQueue.push({
      type: 'endCharge',
    });
  }

  completeCharge() {
    this.charge = this.chargeMax;

    this.actorEventQueue.push({
      type: 'chargeMax',
    });
  }

  useChip() {
    if (this.state !== NAVI_STATES.IDLE) {
      this.queuedAction = 'chip';
      return;
    }
    const chip = this.chipFolder.naviChips.shift();
    if (!chip) return;
    console.log('using chip', chip);

    const chipBase = getChipBase(chip.chipBaseId);

    this.currentChipBase = chipBase;

    if (this.manager.bnEngine.actualAction) {
      if (chipBase.dim) {
        const results = [];
        switch (chipBase.type) {
          case 'areaSteal': {
            const tiles = this.manager.bnEngine.grid.firstTeamColTiles(
              this.team === 0 ? 1 : 0,
            );
            const stealTiles = [];
            for (const tile of tiles) {
              let hit = false;
              for (const entity of tile.entities) {
                if (entity.team !== this.team) {
                  hit = true;
                  //damage enemy
                  results.push({
                    type: 'damage',
                    entityId: entity.entityId,
                    damage: chipBase.damage,
                  });
                }
              }
              if (!hit && !tile.claimedBy) {
                stealTiles.push({ gridX: tile.gridX, gridY: tile.gridY });
              }
            }
            results.push({
              type: 'stealTiles',
              tiles: stealTiles,
              team: this.team,
            });

            break;
          }

          case 'widget': {
            let tile;

            switch (this.currentChipBase.location) {
              case 'randomEnemyFront':
                tile = this.grid.randomFreeFrontTile(this.team === 0 ? 1 : 0);
                break;
              default:
                const offX = this.team === 0 ? 1 : -1;

                tile = this.manager.bnEngine.grid.tileAtPos(
                  this.gridX + offX,
                  this.gridY,
                );
                break;
            }

            if (tile && tile.entities.length === 0) {
              results.push({
                type: 'widget',
                gridX: tile.gridX,
                gridY: tile.gridY,
                widgetBaseId: this.currentChipBase.widgetBaseId,
                health: this.currentChipBase.health,
                damage: this.currentChipBase.damage,
                team: this.team,
                healAmount: this.currentChipBase.heal,
                effects: this.currentChipBase.effects,
              });
            }
            break;
          }
          case 'tile': {
            const dir = this.team === 0 ? 1 : -1;

            if (this.manager.bnEngine.actualAction) {
              let tiles = [];
              switch (this.currentChipBase.area) {
                case 'all':
                  tiles.push(...this.grid.tiles);
                  break;
                case 'selfTeam':
                  tiles.push(...this.grid.teamTiles(this.team));
                  break;
                case 'frontOne':
                  tiles.push(this.grid.tileAtPos(this.gridX + dir, this.gridY));
                  break;
              }

              for (const tile of tiles) {
                if (this.currentChipBase.tileType === TILE_TYPE_IDS.CRACKED) {
                  if (tile.type === TILE_TYPE_IDS.BROKEN) {
                    continue;
                  }
                }
                results.push({
                  type: 'changeTileType',
                  gridX: tile.gridX,
                  gridY: tile.gridY,
                  tileType: this.currentChipBase.tileType,
                });
              }
            }
            break;
          }
        }

        this.manager.bnEngine.dim(results);
        return;
      }

      switch (chipBase.type) {
        case 'heal':
          this.heal(chipBase.heal);
          break;
        case 'areaSteal': {
          const tiles = this.manager.bnEngine.grid.firstTeamColTiles(
            this.team === 0 ? 1 : 0,
          );
          const stealTiles = [];
          for (const tile of tiles) {
            let hit = false;
            for (const entity of tile.entities) {
              if (entity.team !== this.team) {
                hit = true;
                //damage enemy
                entity.takeDamage(chipBase.damage, {
                  breaking: this.currentChipBase.breaking,
                  element: this.currentChipBase.element,
                });
              }
            }
            if (!hit) {
              stealTiles.push(tile);
            }
          }
          this.manager.bnEngine.grid.stealTiles(stealTiles, this.team);
          break;
        }
        case 'boomer': {
          const gx = this.team === 0 ? 0 : 5;
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: gx,
            gridY: 2,
            team: this.team,
            bulletBaseId: 4,
            damage: this.currentChipBase.damage,
          });
          break;
        }
        case 'tile': {
          const dir = this.team === 0 ? 1 : -1;

          if (this.manager.bnEngine.actualAction) {
            let tiles = [];
            switch (this.currentChipBase.area) {
              case 'all':
                tiles.push(...this.grid.tiles);
                break;
              case 'selfTeam':
                tiles.push(...this.grid.teamTiles(this.team));
                break;
              case 'frontOne':
                tiles.push(this.grid.tileAtPos(this.gridX + dir, this.gridY));
                break;
            }

            for (const tile of tiles) {
              if (this.currentChipBase.tileType === TILE_TYPE_IDS.CRACKED) {
                if (tile.type === TILE_TYPE_IDS.BROKEN) {
                  continue;
                }
              }
              tile.setType(this.currentChipBase.tileType);
            }
          }
          break;
        }
        case 'flamethrower': {
          this.startFlameThrower(this.currentChipBase.damage);
          break;
        }
        case 'minigun': {
          this.startMinigun(this.currentChipBase.damage);
          break;
        }

        default:
          this.state = NAVI_STATES.CHIP;
          this.stateTime = chipBase.attackDuration;
          this.actorEventQueue.push({
            type: 'startChip',
          });
          break;
      }
    }

    // actual agnostic
    switch (chipBase.type) {
      case 'laser': {
        this.startLaser(
          this.currentChipBase.damage,
          this.currentChipBase.effects,
        );
        break;
      }
    }

    this.manager.bnEngine.eventHandler?.({
      type: 'useChip',
      naviId: this.id,
    });
  }

  logicStep({ tickCount }) {
    if (this.manager.bnEngine.actualAction) {
      if (this.charging) {
        if (this.charge < this.chargeMax) this.charge++;
        if (this.charge === this.chargeMax) {
          this.manager.bnEngine.eventHandler?.({
            type: 'chargeComplete',
            naviId: this.id,
          });
          this.actorEventQueue.push({
            type: 'chargeMax',
          });
          this.charge++;
        }
      }
    }

    switch (this.state) {
      case ENTITY_STATES.IDLE: {
        switch (this.queuedAction) {
          case 'buster':
            this.fireBuster();
            this.queuedAction = null;
            return;
          case 'chip':
            this.useChip();
            this.queuedAction = null;
            return;
        }
        if (this.busterKeyHeld && !this.charging) {
          this.startCharging();
        }

        break;
      }
      case NAVI_STATES.BUSTER: {
        if (this.stateTime === 0) {
          this.actorEventQueue.push({
            type: 'endBuster',
          });
          this.state = NAVI_STATES.IDLE;
        } else {
          this.stateTime--;
        }
        break;
      }

      case NAVI_STATES.CHIP: {
        if (
          this.currentChipBase.attackDuration - this.stateTime ===
          this.currentChipBase.attackFrame
        ) {
          switch (this.currentChipBase.type) {
            case 'cannon': {
              const dir = this.team === 0 ? 1 : -1;

              if (this.manager.bnEngine.actualAction) {
                const hit = this.grid.scanEntity(
                  this.gridX + dir,
                  this.gridY,
                  dir,
                );
                if (hit) {
                  hit.takeDamage(this.currentChipBase.damage, {
                    breaking: this.currentChipBase.breaking,
                    element: this.currentChipBase.element,
                  });
                  this.actorEventQueue.push({
                    type: 'hitEffect',
                    gridX: hit.gridX,
                    gridY: hit.gridY,
                    aniKey: 'cannon-blast',
                  });
                }
              }
              break;
            }
            case 'hitscan': {
              const dir = this.team === 0 ? 1 : -1;

              if (this.manager.bnEngine.actualAction) {
                const hit = this.grid.scanEntity(
                  this.gridX + dir,
                  this.gridY,
                  dir,
                );
                if (hit) {
                  this.chipTrigger(hit.gridX, hit.gridY);
                }
              }
              break;
            }
            case 'sword': {
              if (this.manager.bnEngine.actualAction) {
                triggerAttack(this.grid, this.gridX, this.gridY, {
                  hitPattern: this.currentChipBase.hitPattern,
                  source: this,
                  team: this.team,
                  damage: this.currentChipBase.damage,
                  element: this.currentChipBase.element,
                });
              }
              break;
            }
            case 'shockwave': {
              if (this.manager.bnEngine.actualAction) {
                const offX = this.team === 0 ? 1 : -1;

                this.manager.bnEngine.bulletManager.spawnBullet({
                  gridX: this.gridX + offX,
                  gridY: this.gridY,
                  team: this.team,
                  bulletBaseId: 0,
                  damage: this.currentChipBase.damage,
                  moveDelay: this.currentChipBase.moveDelay,
                  stunDuration: this.currentChipBase.stunDuration,
                });
              }
              break;
            }
            case 'bullet': {
              if (this.manager.bnEngine.actualAction) {
                const offX = this.team === 0 ? 1 : -1;

                this.manager.bnEngine.bulletManager.spawnBullet({
                  gridX: this.gridX + offX * this.currentChipBase.offsetX,
                  gridY: this.gridY,
                  team: this.team,
                  bulletBaseId: 1,
                  damage: this.currentChipBase.damage,
                  effects: this.currentChipBase.effects,
                });
              }
              break;
            }
            case 'bomb': {
              if (this.manager.bnEngine.actualAction) {
                this.manager.bnEngine.bulletManager.spawnBullet({
                  gridX: this.gridX,
                  gridY: this.gridY,
                  team: this.team,
                  bulletBaseId: this.currentChipBase.bulletBaseId,
                  damage: this.currentChipBase.damage,
                  effects: this.currentChipBase.effects,
                  tileEffects: this.currentChipBase.tileEffects,
                  hitPattern: this.currentChipBase.hitPattern,
                  breaking: this.currentChipBase.breaking,
                });
              }
              break;
            }
            case 'blast': {
              if (this.manager.bnEngine.actualAction) {
                const dir = this.team === 0 ? 1 : -1;
                const tile = this.grid.tileAtPos(this.gridX + dir, this.gridY);
                if (tile && tile.type !== TILE_TYPE_IDS.BROKEN) {
                  this.manager.bnEngine.bulletManager.spawnBullet({
                    gridX: this.gridX + dir,
                    gridY: this.gridY,
                    team: this.team,
                    bulletBaseId: 5,
                    lifeDuration: this.stateTime,
                    damage: this.currentChipBase.damage,
                    tileEffects: this.currentChipBase.tileEffects,
                  });
                }
              }
              break;
            }
            case 'tornado': {
              if (this.manager.bnEngine.actualAction) {
                const offX = this.team === 0 ? 1 : -1;

                this.manager.bnEngine.bulletManager.spawnBullet({
                  gridX: this.gridX + offX * this.currentChipBase.offsetX,
                  gridY: this.gridY,
                  team: this.team,
                  bulletBaseId: 100,
                  damage: this.currentChipBase.damage,
                  effects: this.currentChipBase.effects,
                });
              }
              break;
            }
            case 'snare': {
              if (this.manager.bnEngine.actualAction) {
                const offX = this.team === 0 ? 1 : -1;

                this.manager.bnEngine.bulletManager.spawnBullet({
                  gridX: this.gridX + offX * 2,
                  gridY: this.gridY,
                  team: this.team,
                  bulletBaseId: 200,
                  damage: this.currentChipBase.damage,
                  effects: this.currentChipBase.effects,
                });
              }
              break;
            }
            case 'crack': {
              if (this.manager.bnEngine.actualAction) {
                const offX = this.team === 0 ? 1 : -1;
                const tile = this.manager.bnEngine.grid.tileAtPos(
                  this.gridX + offX,
                  this.gridY,
                );
                if (tile.type !== TILE_TYPE_IDS.BROKEN) {
                  this.manager.bnEngine.grid.setTileType(
                    this.gridX + offX,
                    this.gridY,
                    TILE_TYPE_IDS.CRACKED,
                  );
                }
              }
              break;
            }
            case 'break': {
              if (this.manager.bnEngine.actualAction) {
                const offX = this.team === 0 ? 1 : -1;
                const tile = this.manager.bnEngine.grid.tileAtPos(
                  this.gridX + offX,
                  this.gridY,
                );
                if (tile.canMoveTo()) {
                  this.manager.bnEngine.grid.setTileType(
                    this.gridX + offX,
                    this.gridY,
                    TILE_TYPE_IDS.BROKEN,
                  );
                }
              }
              break;
            }
            case 'widget': {
              if (this.manager.bnEngine.actualAction) {
                let tile;

                switch (this.currentChipBase.location) {
                  case 'randomEnemyFront':
                    tile = this.grid.randomFreeFrontTile(
                      this.team === 0 ? 1 : 0,
                    );
                    break;
                  default:
                    const offX = this.team === 0 ? 1 : -1;

                    tile = this.manager.bnEngine.grid.tileAtPos(
                      this.gridX + offX,
                      this.gridY,
                    );
                    break;
                }

                if (tile && tile.entities.length === 0) {
                  this.manager.bnEngine.widgetManager.spawnWidget({
                    gridX: tile.gridX,
                    gridY: tile.gridY,
                    widgetBaseId: this.currentChipBase.widgetBaseId,
                    health: this.currentChipBase.health,
                    damage: this.currentChipBase.damage,
                    team: this.team,
                    healAmount: this.currentChipBase.heal,
                    effects: this.currentChipBase.effects,
                  });
                }
              }
              break;
            }
          }
        }
        if (
          this.currentChipBase.attackDuration - this.stateTime ===
          this.currentChipBase.attackFrame2
        ) {
          switch (this.currentChipBase.type) {
            case 'blast':
              if (this.manager.bnEngine.actualAction) {
                const dir = this.team === 0 ? 1 : -1;
                const targetTiles = [
                  { gridX: this.gridX + dir * 2, gridY: this.gridY },
                  { gridX: this.gridX + dir * 2, gridY: this.gridY + 1 },
                  { gridX: this.gridX + dir * 2, gridY: this.gridY - 1 },
                ];

                for (const targetTile of targetTiles) {
                  const tile = this.grid.tileAtPos(
                    targetTile.gridX,
                    targetTile.gridY,
                  );
                  if (!tile || tile.type === TILE_TYPE_IDS.BROKEN) continue;
                  this.manager.bnEngine.bulletManager.spawnBullet({
                    gridX: targetTile.gridX,
                    gridY: targetTile.gridY,
                    team: this.team,
                    bulletBaseId: 5,
                    lifeDuration: this.stateTime,
                    damage: this.currentChipBase.damage,
                    tileEffects: this.currentChipBase.tileEffects,
                  });
                }
              }
              break;
          }
        }
        if (this.stateTime === 0) {
          this.actorEventQueue.push({
            type: 'endChip',
          });
          this.currentChipBase = null;
          this.state = NAVI_STATES.IDLE;
        } else {
          this.stateTime--;
        }
        break;
      }

      case NAVI_STATES.SWORD: {
        if (this.stateTime === 0) {
          this.state = NAVI_STATES.IDLE;
        } else if (this.stateTime === 10) {
          this.actorEventQueue.push({
            type: 'startAttack',
          });
        } else if (this.stateTime === 8) {
          triggerAttack(this.grid, this.gridX, this.gridY, {
            hitPattern: 'sword',
            source: this,
            team: this.team,
            damage: this.swordDamage,
          });
        }
        this.stateTime--;
        break;
      }

      case NAVI_STATES.FLAMETHROWER: {
        const dir = this.team === 0 ? 1 : -1;

        if (this.stateTime === 18) {
          this.actorEventQueue.push({
            type: 'startAttack',
          });
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX + dir * 1,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 110,
            damage: this.currentDamage,
            hitEntities: this.currentHitEntities,
          });
        } else if (this.stateTime === 15) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX + dir * 2,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 110,
            damage: this.currentDamage,
            hitEntities: this.currentHitEntities,
          });
        } else if (this.stateTime === 12) {
          this.manager.bnEngine.bulletManager.spawnBullet({
            gridX: this.gridX + dir * 3,
            gridY: this.gridY,
            team: this.team,
            bulletBaseId: 110,
            damage: this.currentDamage,
            hitEntities: this.currentHitEntities,
          });
        }
        if (this.stateTime === 0) {
          this.state = NAVI_STATES.IDLE;
        } else {
          this.stateTime--;
        }
        break;
      }

      case NAVI_STATES.ZAP_RING: {
        if (this.stateTime === 4) {
          this.actorEventQueue.push({
            type: 'startAttack',
          });
          if (this.manager.bnEngine.actualAction) {
            const dir = this.team === 0 ? 1 : -1;

            this.manager.bnEngine.bulletManager.spawnBullet({
              gridX: this.gridX + dir,
              gridY: this.gridY,
              team: this.team,
              bulletBaseId: 1,
              damage: this.currentDamage,
              effects: [{ type: 'stun', duration: 30 }],
            });
          }
        }
        if (this.stateTime === 0) {
          this.state = NAVI_STATES.IDLE;
        } else {
          this.stateTime--;
        }
        break;
      }

      case NAVI_STATES.MINIGUN: {
        if (this.stateTime > 8 && (this.stateTime + 6) % 3 === 0) {
          this.actorEventQueue.push({
            type: 'startAttack',
          });
          const dir = this.team === 0 ? 1 : -1;
          const hit = this.grid.scanEntity(this.gridX + dir, this.gridY, dir);
          if (hit) {
            if (this.manager.bnEngine.actualAction) {
              hit.takeDamage(this.currentDamage);
            }
            this.actorEventQueue.push({
              type: 'hitEffect',
              gridX: hit.gridX,
              gridY: hit.gridY,
            });
          }
        }
        if (this.stateTime === 0) {
          this.state = NAVI_STATES.IDLE;
        } else {
          this.stateTime--;
        }
        break;
      }

      case NAVI_STATES.TORNADO: {
        if (this.stateTime === 16) {
          this.actorEventQueue.push({
            type: 'startAttack',
          });
          if (this.manager.bnEngine.actualAction) {
            const dir = this.team === 0 ? 1 : -1;
            this.manager.bnEngine.bulletManager.spawnBullet({
              gridX: this.gridX + dir * 2,
              gridY: this.gridY,
              team: this.team,
              bulletBaseId: 100,
              damage: this.currentDamage,
              effects: this.currentEffects,
            });
          }
        }
        if (this.stateTime === 0) {
          this.state = NAVI_STATES.IDLE;
        } else {
          this.stateTime--;
        }
        break;
      }

      case NAVI_STATES.LASER: {
        if (this.stateTime === 18) {
          this.actorEventQueue.push({
            type: 'startAttack',
          });
          const dir = this.team === 0 ? 1 : -1;
          console.log('meowwooo');

          triggerAttack(this.grid, this.gridX + dir, this.gridY, {
            team: this.team,
            damage: this.currentDamage,
            hitAniKey: 'bullet-impact-2',
            hitPattern: 'laser',
            dontDamage: !this.manager.bnEngine.actualAction,
          });
        }
        if (this.stateTime === 0) {
          this.state = NAVI_STATES.IDLE;
        } else {
          this.stateTime--;
        }
        break;
      }
    }

    super.logicStep({ tickCount });
  }

  damagePos(gridX, gridY) {
    const tile = this.grid.tileAtPos(gridX, gridY);
    if (!tile) return;
    let damage = this.currentChipBase.damage;
    if (
      this.currentChipBase.element === 'fire' &&
      tile.type === TILE_TYPE_IDS.GRASS
    ) {
      damage *= 2;
      tile.setType(TILE_TYPE_IDS.NORMAL);
    }
    const dir = this.team === 0 ? 1 : -1;
    for (const entity of tile.entities) {
      entity.takeDamage(damage, {
        breaking: this.currentChipBase.breaking,
        element: this.currentChipBase.element,
      });

      for (const effect of this.currentChipBase.effects) {
        switch (effect.type) {
          case 'stun':
            entity.stun(effect.stunDuration);
            break;
          case 'push':
            entity.floatTo(entity.gridX + dir, entity.gridY, {
              moveDuration: 3,
              checkFree: true,
            });
            break;
        }
      }
    }
  }

  chipTrigger(gridX, gridY) {
    const dir = this.team === 0 ? 1 : -1;
    const targetTiles = [];

    switch (this.currentChipBase.hitPattern) {
      case 'shotgun':
        targetTiles.push({ x: gridX, y: gridY });
        targetTiles.push({ x: gridX + 1, y: gridY });
        break;

      case 'v': {
        targetTiles.push({ x: gridX, y: gridY });
        targetTiles.push({ x: gridX + dir, y: gridY - 1 });
        targetTiles.push({ x: gridX + dir, y: gridY + 1 });

        break;
      }
      case 'spreader': {
        for (let i = -1; i < 2; i++) {
          for (let j = -1; j < 2; j++) {
            targetTiles.push({ x: gridX + j, y: gridY + i });
          }
        }
        break;
      }

      default: {
        targetTiles.push({ x: gridX, y: gridY });
      }
    }

    for (const target of targetTiles) {
      this.damagePos(target.x, target.y);
    }
  }

  triggerAttack(gridX, gridY, props) {
    const { hitPattern } = props;
    const dir = this.team === 0 ? 1 : -1;
    const targetTiles = [];

    switch (hitPattern) {
      case 'shotgun':
        targetTiles.push({ x: gridX, y: gridY });
        targetTiles.push({ x: gridX + 1, y: gridY });
        break;

      case 'v': {
        targetTiles.push({ x: gridX, y: gridY });
        targetTiles.push({ x: gridX + dir, y: gridY - 1 });
        targetTiles.push({ x: gridX + dir, y: gridY + 1 });

        break;
      }
      case 'spreader': {
        for (let i = -1; i < 2; i++) {
          for (let j = -1; j < 2; j++) {
            targetTiles.push({ x: gridX + j, y: gridY + i });
          }
        }
        break;
      }

      default: {
        targetTiles.push({ x: gridX, y: gridY });
      }
    }

    for (const target of targetTiles) {
      this.damagePosBobo(target.x, target.y, props);
    }
  }

  damagePosBobo(gridX, gridY, { element, breaking, damage, effects }) {
    const tile = this.grid.tileAtPos(gridX, gridY);
    if (!tile) return;
    if (element === 'fire' && tile.type === TILE_TYPE_IDS.GRASS) {
      damage *= 2;
      tile.setType(TILE_TYPE_IDS.NORMAL);
    }
    const dir = this.team === 0 ? 1 : -1;
    for (const entity of tile.entities) {
      entity.takeDamage(damage, {
        breaking,
        element,
      });

      for (const effect of effects || []) {
        switch (effect.type) {
          case 'stun':
            entity.stun(effect.stunDuration);
            break;
          case 'push':
            entity.floatTo(entity.gridX + dir, entity.gridY, {
              moveDuration: 3,
              checkFree: true,
            });
            break;
        }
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

  moveInDir(x, y) {
    if (this.state !== NAVI_STATES.IDLE) return;
    if (
      this.grid.tileMovable(this.gridX + x, this.gridY + y, this.team, {
        float: this.isFloating(),
      })
    ) {
      this.moveTo(this.gridX + x, this.gridY + y);
    }
  }

  takeDamage(damage, options) {
    super.takeDamage(damage, options);

    this.manager.bnEngine.eventHandler?.({
      type: 'entityTakeDamage',
      naviId: this.id,
      health: this.health,
    });
  }

  stun(duration) {
    this.endCharge();

    super.stun(duration);

    this.manager.bnEngine.eventHandler?.({
      type: 'entityStun',
      entityId: this.entityId,
      duration,
    });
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

  startSwordAttack(damage) {
    this.swordDamage = damage;
    this.state = NAVI_STATES.SWORD;
    this.stateTime = 15;
    this.actorEventQueue.push({
      type: 'startWindup',
      aniKey: 'sword',
    });
  }

  startFlameThrower(damage) {
    this.state = NAVI_STATES.FLAMETHROWER;
    this.currentDamage = damage;
    this.stateTime = 20;
    this.actorEventQueue.push({
      type: 'startWindup',
      aniKey: 'psa15Pistol',
    });
    this.currentHitEntities = [];
  }

  startZapRing(damage) {
    this.state = NAVI_STATES.ZAP_RING;
    this.currentDamage = damage;
    this.stateTime = 8;
    this.actorEventQueue.push({
      type: 'startWindup',
      aniKey: 'psa15Pistol',
    });
  }

  startMinigun(damage) {
    this.state = NAVI_STATES.MINIGUN;
    this.stateTime = 22;
    this.currentDamage = damage;
    this.actorEventQueue.push({
      type: 'startWindup',
      aniKey: 'psa15Pistol',
    });
    this.actorEventQueue.push({
      type: 'startAttack',
    });
  }

  startTornado(damage, effects) {
    this.state = NAVI_STATES.TORNADO;
    this.stateTime = 20;
    this.currentDamage = damage;
    this.currentEffects = effects;
    this.actorEventQueue.push({
      type: 'startWindup',
      aniKey: 'psa15Pistol',
    });
  }

  startLaser(damage, effects) {
    this.state = NAVI_STATES.LASER;
    this.stateTime = 22;
    this.currentDamage = damage;
    this.currentEffects = effects;
    this.actorEventQueue.push({
      type: 'startWindup',
      aniKey: 'psa-dagger',
    });
  }

  aiAction() {
    this.state = ENTITY_STATES.IDLE;
  }

  setHealth(health) {
    this.health = health;
  }

  die() {
    if (this.manager.config.invincible) return;
    super.die();
    this.manager.naviDied(this);
  }

  getSyncData() {
    return {
      id: this.id,
      gridX: this.gridX,
      gridY: this.gridY,
      ownerId: this.ownerId,
      team: this.team,
      entityId: this.entityId,
      naviData: {
        health: this.health,
        maxHealth: this.maxHealth,
        busterPower: this.busterPower,
        moveSpeed: this.moveSpeed,
        chargeType: this.chargeType,
        chargeSpeed: this.chargeSpeed,
        chargeBaseTime: this.chargeBaseTime,
        buffs: this.buffs,
      },
    };
  }

  reset() {
    this.ownerId = false;
    this.active = false;
    this.chipFolder.reset();
  }
}
