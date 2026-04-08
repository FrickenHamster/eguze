import { TILE_TYPE_IDS } from '../grid/Tile.js';

export const triggerAttack = (grid, gridX, gridY, props) => {
  const { hitPattern, source, team } = props;
  const dir = team === 0 ? 1 : -1;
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

    case 'laser': {
      let gx = gridX;
      while (gx >= 0 && gx <= 5) {
        targetTiles.push({ x: gx, y: gridY });
        grid.actorQueue.push({
          type: 'flash',
          gridX: gx,
          gridY,
          duration: 10,
        });
        gx += dir;
      }
      break;
    }

    case 'sword': {
      targetTiles.push({ x: gridX + dir, y: gridY });
      break;
    }

    case 'wideSword': {
      targetTiles.push({ x: gridX + dir, y: gridY });
      targetTiles.push({ x: gridX + dir, y: gridY - 1 });
      targetTiles.push({ x: gridX + dir, y: gridY + 1 });
      break;
    }

    case 'longSword': {
      targetTiles.push({ x: gridX + dir, y: gridY });
      targetTiles.push({ x: gridX + dir * 2, y: gridY });
      break;
    }

    default: {
      targetTiles.push({ x: gridX, y: gridY });
    }
  }

  for (const target of targetTiles) {
    damagePosBobo(grid, target.x, target.y, props);
  }
};

export const damagePosBobo = (
  grid,
  gridX,
  gridY,
  { element, breaking, damage, effects, team, hitAniKey, dontDamage },
) => {
  let hit = false;
  const tile = grid.tileAtPos(gridX, gridY);
  if (!tile) return;
  if (element === 'fire' && tile.type === TILE_TYPE_IDS.GRASS) {
    damage *= 2;
    tile.setType(TILE_TYPE_IDS.NORMAL);
  }
  const dir = team === 0 ? 1 : -1;
  for (const entity of tile.entities) {
    if (entity.team === team) continue;
    hit = true;

    if (dontDamage) continue;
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

  if (hit && hitAniKey) {
    grid.actorQueue.push({
      type: 'bulletHit',
      gridX,
      gridY,
      aniKey: hitAniKey,
    });
  }
};
