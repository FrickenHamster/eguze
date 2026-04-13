import ChipInv from 'eguze-engine/chips/ChipInv.js';
import {
  getEncounterBase,
  getEncounterOptions,
} from 'eguze-engine/encounters/EncounterBase.js';
import { getChipBase, getRandomChipBase } from 'eguze-engine/chips/ChipBase.js';
import { weightedRandom } from 'eguze-engine/utils/random.js';
import { getShopItemBase } from '../ShopItemBase.js';
import { BOBO_FOLDER, WEAK_FOLDER } from '../StartingFolders.js';
import BossBase, {
  getBossBase,
  getBossOptions,
} from 'eguze-engine/bosses/BossBase.js';
import RogueShop from './RogueShop.js';
import NaviGear from '../../navis/NaviGear.js';
import { getEquipBase, getEquipBaseOptions } from '../../equips/EquipBase.js';

import RogueMap, { getRowIslands } from './RogueMapV2.js';

const REWARD_OPTIONS = [
  {
    value: 'chip',
    weight: 15,
  },
  /*{
    value: 'stat',
    weight: 6,
  },*/
  {
    value: 'equip',
    weight: 10,
  },
  {
    value: 'mystery',
    weight: 0,
  },
];

const STAT_OPTIONS = [
  {
    value: { stat: 'maxHealth', amount: 20 },
    weight: 15,
  },
  {
    value: { stat: 'busterPower', amount: 1 },
    weight: 10,
  },
  {
    value: { stat: 'chargeSpeed', amount: 1 },
    weight: 10,
  },
];

export default class RogueModeV2 {
  constructor(gameManager) {
    this.gameManager = gameManager;
  }

  get roguePage() {
    return this.gameManager.roguePage;
  }

  startMode() {
    this.folder = new ChipInv();
    this.folder.setChips(WEAK_FOLDER);

    this.map = new RogueMap();
    this.map.generate();

    this.extras = new ChipInv();

    this.zenny = 5000;

    this.naviGear = new NaviGear();
    this.naviGear.init();

    this.rogueShop = new RogueShop();

    this.level = 0;
    this.turnCount = 8 + Math.floor(Math.random() * 3);

    this.playerX = this.map.startX;
    this.playerY = this.map.startY;

    this.generateTurnOptions();
  }

  moveToNode(x, y) {
    this.playerX = x;
    this.playerY = y;
    this.gameManager.roguePage.mapView.updateRows(this.playerX, this.playerY);
  }

  generateTurnOptions() {
    const rows = [];
    const visibility = 5;

    for (let i = 1; i <= visibility; i++) {
      const y = this.playerY + i;
      if (y >= this.map.height) break;

      const islands = getRowIslands(this.map, y);
      const rowOptions = [];

      for (const island of islands) {
        // For the first row, only show reachable options
        if (i === 1) {
          const reachable =
            Math.abs(island.xStart - this.playerX) <= 1 ||
            Math.abs(island.xEnd - this.playerX) <= 1 ||
            (this.playerX >= island.xStart && this.playerX <= island.xEnd);

          if (!reachable) continue;
        }

        rowOptions.push(this.createTurnOptionFromIsland(island, y));
      }
      rows.push(rowOptions);
    }

    this.roguePage.showTurn(rows);
  }

  createTurnOptionFromIsland(island, y) {
    const reward = weightedRandom(REWARD_OPTIONS);
    const progressFactor = y / this.map.height;

    const opt = {
      type: island.type,
      hidden: island.hidden,
      x: island.x,
      y: y,
    };

    switch (island.type) {
      case 'virusBattle': {
        const pl = Math.ceil(progressFactor * 100);
        const minPL = pl - 10;
        const maxPL = pl + 20;

        const encounterOptions = getEncounterOptions({
          pl,
          variance: 50,
          minPL,
          maxPL,
        });
        const ee = weightedRandom(encounterOptions);
        const encounterBase = getEncounterBase(ee);

        opt.encounterBaseId = encounterBase.id;
        opt.reward = reward;
        opt.zennyPrize =
          50 +
          Math.ceil(encounterBase.powerLevel) +
          Math.ceil(Math.random() * encounterBase.powerLevel * 2);
        break;
      }
      case 'bossBattle':
      case 'boss': {
        const bossBaseId = weightedRandom(getBossOptions(0, 200));
        const bossBase = getBossBase(bossBaseId);
        opt.type = 'bossBattle';
        opt.bossBaseId = bossBaseId;
        opt.reward = reward;
        opt.zennyPrize = 25 + bossBase.powerLevel;
        break;
      }
      case 'shop': {
        // Metadata for shop is handled in generateShop
        break;
      }
    }

    return opt;
  }

  activateNode(node) {
    this.chosenTurn = node;
    switch (node.type) {
      case 'virusBattle':
        this.gameManager.startOfflineBattle({
          matchType: 'virus',
          encounterId: node.encounterBaseId,
          naviData: this.naviGear.getNaviData(),
          chips: this.folder.chips,
        });
        break;
      case 'bossBattle': {
        this.gameManager.startOfflineBattle({
          matchType: 'boss',
          bossId: node.bossBaseId,
          naviData: this.naviGear.getNaviData(),
          chips: this.folder.chips,
        });
        break;
      }
      case 'shop': {
        this.generateShop();
        break;
      }
    }
  }

  selectTurn(turn) {
    this.chosenTurn = turn;
    this.playerX = turn.x;
    this.playerY = turn.y;
    switch (turn.type) {
      case 'virusBattle':
        this.gameManager.startOfflineBattle({
          matchType: 'virus',
          encounterId: turn.encounterBaseId,
          naviData: this.naviGear.getNaviData(),
          chips: this.folder.chips,
        });
        break;
      case 'bossBattle': {
        this.gameManager.startOfflineBattle({
          matchType: 'boss',
          bossId: turn.bossBaseId,
          naviData: this.naviGear.getNaviData(),
          chips: this.folder.chips,
        });
        break;
      }
      case 'shop': {
        this.generateShop();
        break;
      }
    }
  }

  generateRewards() {
    this.rewards = [];

    switch (this.chosenTurn.reward) {
      case 'chip': {
        for (let i = 0; i < 3; i++) {
          const chipBase = getRandomChipBase();

          const n = Math.floor(Math.random() * chipBase.codes.length);
          const code = chipBase.codes[n];
          this.rewards.push({
            type: 'chip',
            chipBaseId: chipBase.id,
            code,
            onClick: () => {
              this.choseReward(i);
            },
          });
        }

        break;
      }

      case 'stat': {
        for (let i = 0; i < 3; i++) {
          const buffStat = weightedRandom(STAT_OPTIONS);
          this.rewards.push({
            type: 'stat',
            ...buffStat,
            onClick: () => {
              this.choseReward(i);
            },
          });
        }
        break;
      }

      case 'equip': {
        for (let i = 0; i < 3; i++) {
          const equipBaseId = weightedRandom(
            getEquipBaseOptions({ pl: 150, variance: 100 }),
          );
          this.rewards.push({
            type: 'equip',
            equipBaseId,
            onClick: () => {
              this.choseReward(i);
            },
          });
        }
        break;
      }

      case 'mystery': {
        break;
      }
    }

    this.roguePage.showRewards(this.rewards);
  }

  choseReward(rewardInd) {
    const reward = this.rewards[rewardInd];
    switch (reward.type) {
      case 'chip':
        this.gainChip({
          chipBaseId: reward.chipBaseId,
          code: reward.code,
        });
        break;
      case 'stat':
        this.gainStat(reward.stat, reward.amount);
        break;
      case 'equip':
        this.naviGear.equip(reward.equipBaseId);
        break;
    }

    this.roguePage.naviDetailsPanel.refresh();

    this.generateTurnOptions();
  }

  generateShop() {
    /*this.shopItems = [];
    for (let i = 0; i < 6; i++) {
      const type = Math.random() < 0.3 ? 'chip' : 'item';

      switch (type) {
        case 'chip': {
          const options = getChipShopItemOptions();
          const shopItemBaseId = weightedRandom(options);
          const chipBase = getRandomChipBase();
          const n = Math.floor(Math.random() * chipBase.codes.length);
          const code = chipBase.codes[n];
          this.shopItems.push({
            shopItemBaseId,
            chipBaseId: chipBase.id,
            code,
            price:
              25 +
              chipBase.rank * 10 +
              Math.floor(Math.random() * chipBase.rank * 10),
            showName: Math.random() > 0.7,
          });
          break;
        }

        default: {
          const options = getDefaultShopItemOptions();
          const shopItemBaseId = weightedRandom(options);

          this.shopItems.push({
            shopItemBaseId,
          });
          break;
        }
      }
    }*/

    this.rogueShop.generateShop();
    this.roguePage.showShop(this.rogueShop.shopItems, this.zenny);
  }

  buyShopItem(shopInd) {
    const shopItem = this.rogueShop.shopItems[shopInd];
    const shopItemBase = getShopItemBase(shopItem.shopItemBaseId);

    const price =
      shopItem.price === undefined ? shopItemBase.price : shopItem.price;

    if (this.zenny < price) {
      return;
    }
    this.zenny -= price;

    switch (shopItemBase.type) {
      case 'chip':
        this.gainChip({
          chipBaseId: shopItem.chipBaseId,
          code: shopItem.code,
        });
        break;
      case 'chipPack': {
        for (const chip of shopItem.chipPack.chips) {
          this.gainChip(chip);
        }
        break;
      }
      case 'equip':
        this.naviGear.equip(shopItem.equipBaseId);
        const equipBase = getEquipBase(shopItem.equipBaseId);
        this.gameManager.toastManager.showToast(
          `Got equipment ${equipBase.name}`,
        );

        break;
    }

    for (const effect of shopItemBase.effects) {
      switch (effect.type) {
        case 'heal': {
          break;
        }
        case 'buff': {
          this.naviGear.addBuff(effect);
          break;
        }
      }
    }

    this.roguePage.naviDetailsPanel.refresh();
    this.rogueShop.shopItems[shopInd] = undefined;
    this.roguePage.shopPanel.refreshShop(this.rogueShop.shopItems, this.zenny);
  }

  finishShopping() {
    this.generateTurnOptions();
  }

  battleWon(naviData) {
    this.generateRewards();
    this.naviGear.naviData.health = naviData.health;
    this.zenny += this.chosenTurn.zennyPrize;
    this.naviGear.combatOver();
    this.roguePage.naviDetailsPanel.refresh();
    this.gameManager.toastManager.showToast(
      `Gained ${this.chosenTurn.zennyPrize} Zenny`,
    );
  }

  gainChip(chip) {
    this.extras.addChip(chip.chipBaseId, chip.code);

    const chipBase = getChipBase(chip.chipBaseId);
    this.gameManager.toastManager.showToast(
      `Got chip ${chipBase.name}[${chip.code}]`,
    );
  }

  gainStat(stat, amount) {
    // todo buffs
    this.roguePage.naviDetailsPanel.refresh();
  }

  selectFolder() {
    this.gameManager.folderSelect(this.folder, this.extras);
  }
}
