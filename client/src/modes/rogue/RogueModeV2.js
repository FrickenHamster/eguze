import ChipInv from 'eguze-engine/chips/ChipInv.js';
import { getChipBase, getRandomChipBase } from 'eguze-engine/chips/ChipBase.js';
import { weightedRandom } from 'eguze-engine/utils/random.js';
import { getShopItemBase } from '../ShopItemBase.js';
import { BOBO_FOLDER, WEAK_FOLDER } from '../StartingFolders.js';
import RogueShop from './RogueShop.js';
import NaviGear from '../../navis/NaviGear.js';
import { getEquipBase, getEquipBaseOptions } from '../../equips/EquipBase.js';

import RogueMap from './RogueMapV2.js';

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

    this.playerX = this.map.startX;
    this.playerY = this.map.startY;

    this.roguePage.mapView.showMap(this);

    this.moveToNode(this.playerX, this.playerY);
  }

  moveToNode(x, y) {
    this.playerX = x;
    this.playerY = y;

    this.gameManager.roguePage.updatePosition(this.playerX, this.playerY);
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
      case 'boss': {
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
    this.roguePage.showMap();
  }

  generateShop() {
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
    this.roguePage.showMap();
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
