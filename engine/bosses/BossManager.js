import BoboBoss from './BoboBoss.js';
import { getBossBase } from './BossBase.js';
import IncelBoss from './IncelBoss.js';
import ShamanBoss from './ShamanBoss.js';
import NormieBoss from './NormieBoss.js';
import IceBoss from './IceBoss.js';
import CastleBoss from './CastleBoss.js';
import RamielBoss from './RamielBoss.js';
import LockonBoss from './LockonBoss.js';
import GutsBoss from './GutsBoss.js';

export default class BossManager {
  constructor(bnEngine, config) {
    this.bnEngine = bnEngine;
    this.config = config;
  }

  spawnBoss(props) {
    const { bossBaseId } = props;
    const bossBase = getBossBase(bossBaseId);

    const entityId = this.bnEngine.entityManager.getFreeId();
    props.entityId = entityId;

    switch (bossBase.type) {
      case 'bobo': {
        this.boss = new BoboBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }

      case 'incel': {
        this.boss = new IncelBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }
      case 'shaman': {
        this.boss = new ShamanBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }
      case 'normie': {
        this.boss = new NormieBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }
      case 'ice': {
        this.boss = new IceBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }
      case 'castle': {
        this.boss = new CastleBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }
      case 'ramiel': {
        this.boss = new RamielBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }
      case 'lockon': {
        this.boss = new LockonBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }
      case 'guts': {
        this.boss = new GutsBoss(this, this.bnEngine.grid);
        this.boss.spawn(props);

        this.bnEngine.spawnQueue.push({
          type: 'boss',
          boss: this.boss,
        });
        break;
      }
    }

    this.bnEngine.entityManager.setEntity(entityId, this.boss);
  }

  logicStep(props) {
    this.boss?.logicStep(props);
  }

  bossDied() {
    this.bnEngine.eventHandler?.({
      type: 'win',
      naviData: {
        health: this.bnEngine.naviManager.activeNavis[0].health,
      },
    });
  }
}
