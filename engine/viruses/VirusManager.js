import Virus from './Virus.js';
import { getVirusBase } from './VirusBase.js';
import FlakVirus from './FlakVirus.js';
import HardHeadVirus from './HardHeadVirus.js';
import ShrimpyVirus from './ShrimpyVirus.js';
import BunnyVirus from './BunnyVirus.js';
import DodgerVirus from './DodgerVirus.js';
import SpikeyVirus from './SpikeyVirus.js';
import SwordTurretVirus from './SwordTurretVirus.js';
import FlamethrowerTurretVirus from './FlamethrowerTurretVirus.js';
import FishyVirus from './FishyVirus.js';
import WindBoxVirus from './WindBoxVirus.js';
import MetVirus from './MetVirus.js';

export default class VirusManager {
  constructor(bnEngine, config) {
    this.bnEngine = bnEngine;
    this.config = config;

    this.activeViruses = [];
    this.init();
  }

  init() {
    this.metQueue = [];
  }

  spawnVirus({ virusId, gridX, gridY, team, virusBaseId }) {
    // doesn't work online right now
    const virusBase = getVirusBase(virusBaseId);

    let virus;

    if (virus?.active) {
      console.log('activating active virus');
    }

    switch (virusBase.type) {
      case 'met':
        virus = new MetVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'cannon':
        virus = new FlakVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'hardHead':
        virus = new HardHeadVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'shrimpy':
        virus = new ShrimpyVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'bunny':
        virus = new BunnyVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'spikey':
        virus = new SpikeyVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'dodger':
        virus = new DodgerVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'fishy':
        virus = new FishyVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'swordTurret':
        virus = new SwordTurretVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'flamethrowerTurret':
        virus = new FlamethrowerTurretVirus(this, virusId, this.bnEngine.grid);
        break;
      case 'windBox':
        virus = new WindBoxVirus(this, virusId, this.bnEngine.grid);
        break;
      default:
        virus = new Virus(this, virusId, this.bnEngine.grid);
        break;
    }

    const entityId = this.bnEngine.entityManager.getFreeId();

    virus.activate();
    virus.spawn({ gridX, gridY, team, virusBaseId, entityId });

    this.bnEngine.entityManager.setEntity(entityId, virus);

    this.activeViruses.push(virus);

    if (virusBase.type === 'met') {
      if (!this.chosen) {
        virus.gainTotem();
        this.chosen = virus;
      } else {
        this.metQueue.push(virus);
      }
    }

    this.bnEngine.spawnQueue.push({
      type: 'virus',
      virus,
    });

    return virus;
  }

  logicStep(props) {
    for (const virus of this.activeViruses) {
      virus.logicStep(props);
    }
  }

  yieldTotem(virus) {
    virus.hasTotem = false;
    this.metQueue.push(virus);
    this.chosen = this.metQueue.shift();
    while (this.chosen && !this.chosen.alive) {
      this.chosen = this.metQueue.shift();
    }
    this.chosen?.gainTotem();
  }

  virusDied(virus) {
    const ind = this.activeViruses.indexOf(virus);
    if (ind === -1) {
      console.log('removing nonactive virus');
      return;
    }

    if (virus.hasTotem) this.yieldTotem(virus);

    this.activeViruses.splice(ind, 1);

    if (this.activeViruses.length === 0) {
      this.bnEngine.eventHandler?.({
        type: 'win',
        naviData: {
          health: this.bnEngine.naviManager.activeNavis[0].health,
        },
      });
    }
  }

  reset() {
    /*for (const virus of this.activeViruses) {
      virus.reset();
    }*/
    this.metQueue = [];
    this.activeViruses = [];
  }
}
