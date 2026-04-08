import NaviManager from './navis/NaviManager.js';
import Grid from './grid/Grid.js';
import VirusManager from './viruses/VirusManager.js';
import BulletManager from './bullet/BulletManager.js';
import EntityManager from './entities/EntityManager';
import WidgetManager from './widgets/WidgetManager.js';
import BossManager from './bosses/BossManager.js';
import {
  getEncounterBase,
  getRandomEncounterBase,
} from './encounters/EncounterBase.js';

export default class BNEngine {
  constructor(config, eventHandler) {
    this.config = config;
    this.grid = new Grid(this);
    this.grid.init({ width: 6, height: 3 });
    this.naviManager = new NaviManager(this, config);
    this.virusManager = new VirusManager(this, config);
    this.bossManager = new BossManager(this, config);
    this.bulletManager = new BulletManager(this, config);
    this.widgetManager = new WidgetManager(this, config);
    this.entityManager = new EntityManager(this, config);
    this.spawnQueue = [];
    this.eventHandler = eventHandler;
    this.state = 'init';
  }

  startBattle(players, randomizeChips) {
    const navis = [];

    for (let i = 0; i < 2; i++) {
      const player = players[i];
      const gridX = player.team === 0 ? 1 : 4;

      const naviData = {
        moveSpeed: 20,
        chargeType: 'laser',
        chargeDamage: 4,
        chargeSpeed: 5,
        buffs: [
          {
            type: 'undershirt',
          },
          /*{
			type: 'float',
		  },*/
          {
            type: 'regen',
            amount: 1,
          },
        ],
      };

      const entityId = this.entityManager.getFreeId();

      const navi = this.naviManager.spawnNavi({
        ownerId: player.id,
        team: player.team,
        gridX,
        gridY: 1,
        randomizeChips,
        entityId,
        naviData,
      });

      this.entityManager.setEntity(entityId, navi);

      navis.push(navi);
    }

    this.initBattle();

    return { naviDatas: navis.map(n => n.getSyncData()) };
  }

  syncGame({ naviDatas }) {
    const navis = [];
    for (const data of naviDatas) {
      const navi = this.naviManager.spawnNavi({
        naviId: data.id,
        entityId: data.entityId,
        gridX: data.gridX,
        gridY: data.gridY,
        ownerId: data.ownerId,
        team: data.team,
        naviData: data.naviData,
        online: true,
      });
      navis.push(navi);
    }

    this.initBattle();

    return { navis };
  }

  loadEncounter(encounterBaseId) {
    const encounterBase =
      encounterBaseId === undefined
        ? getRandomEncounterBase()
        : getEncounterBase(encounterBaseId);

    for (const virus of encounterBase.viruses) {
      this.virusManager.spawnVirus({
        virusBaseId: virus.virusBaseId,
        gridX: virus.gridX,
        gridY: virus.gridY,
        team: 1,
      });
    }
    for (const widget of encounterBase.widgets) {
      this.widgetManager.spawnWidget({
        widgetBaseId: widget.widgetBaseId,
        gridX: widget.gridX,
        gridY: widget.gridY,
        team: widget.team,
        health: widget.health,
      });
    }
  }

  initBattle() {
    this.customTime = 0;
    this.maxCustomTime = this.config.maxCustomTime || 200;

    this.tickCount = 0;
    this.state = 'battle';
  }

  logicStep(props) {
    switch (this.state) {
      case 'battle':
        this.naviManager.logicStep(props);
        this.virusManager.logicStep(props);
        this.bossManager.logicStep(props);
        this.widgetManager.logicStep(props);
        this.bulletManager.logicStep(props);
        this.grid.logicStep(props);

        if (this.customTime < this.maxCustomTime) {
          this.customTime++;
        }
        break;

      case 'dim':
        if (this.actualAction) {
          if (this.dimTimer === 20) {
            for (const result of this.dimResults) {
              switch (result.type) {
                case 'damage':
                  const entity = this.entityManager.entityMap[result.entityId];
                  entity.takeDamage(result.damage);
                  break;
                case 'stealTiles':
                  const tiles = result.tiles.map(t =>
                    this.grid.tileAtPos(t.gridX, t.gridY),
                  );
                  this.grid.stealTiles(tiles, result.team, false);
                  break;
                case 'widget':
                  this.widgetManager.spawnWidget(result);
                  break;
                case 'changeTileType':
                  const tile = this.grid.tileAtPos(result.gridX, result.gridY);
                  tile.setType(result.tileType, false);
                  break;
              }
            }

            this.grid.processQueues();
          } else if (this.dimTimer === 0) {
            this.unDim();
          }
          this.dimTimer--;
        }
        break;
    }
  }

  getCustomPercent() {
    return this.customTime / this.maxCustomTime;
  }

  canCustom() {
    return this.customTime >= this.maxCustomTime;
  }

  resetCustom() {
    this.customTime = 0;
  }

  setActualAction(actualAction) {
    this.actualAction = actualAction;
  }

  dim(dimResults) {
    this.state = 'dim';
    this.dimResults = dimResults;
    this.dimTimer = 35;
    this.eventHandler?.({
      type: 'startDim',
    });
  }

  unDim() {
    this.state = 'battle';
    this.eventHandler?.({
      type: 'dimOver',
    });
  }

  reset() {
    this.grid.reset();
    this.naviManager.reset();
    this.widgetManager.reset();
    this.bulletManager.reset();
    this.virusManager.reset();

    this.entityManager.reset();
  }
}
