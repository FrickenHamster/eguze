import ChipInv from 'eguze-engine/chips/ChipInv.js';
import {
  getEncounterBase,
  getEncounterOptions,
} from 'eguze-engine/encounters/EncounterBase.js';
import { getChipBase, getRandomChipBase } from 'eguze-engine/chips/ChipBase.js';
import { weightedRandom } from 'eguze-engine/utils/random.js';
import { getShopItemBase } from './ShopItemBase.js';
import { BOBO_FOLDER, WEAK_FOLDER } from './StartingFolders.js';
import BossBase, {
  getBossBase,
  getBossOptions,
} from 'eguze-engine/bosses/BossBase.js';
import RogueShop from './rogue/RogueShop.js';
import NaviGear from '../navis/NaviGear.js';
import { getEquipBase, getEquipBaseOptions } from '../equips/EquipBase.js';

import RogueMap from './rogue/RogueMapV2.js';

const TURN_OPTIONS = [
  {
    value: 'virusBattle',
    weight: 15,
  },
  {
    value: 'bossBattle',
    weight: 0,
  },
  {
    value: 'shop',
    weight: 5,
  },
  {
    value: 'event',
    weight: 0,
  },
];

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

export default class RogueMode {
  constructor(gameManager) {
    this.gameManager = gameManager;
  }

  startMode(roguePage) {
    this.roguePage = roguePage;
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

    this.generateTurnOptions();
  }

  generateTurnOptions() {
    const turnOptions = [];

    const plLow = Math.min(this.level * 25, 100);
    const plHigh = Math.max((this.level + 1) * 25, 25);

    if (this.turnCount <= 0) {
      const zennyPrize = 125;
      const reward = weightedRandom(REWARD_OPTIONS);

      const bossBaseId = weightedRandom(getBossOptions(plLow, plHigh));

      turnOptions.push({
        type: 'bossBattle',
        reward,
        bossBaseId,
        zennyPrize,
      });
      this.level++;
    } else {
      for (let i = 0; i < 3; i++) {
        const option = weightedRandom(TURN_OPTIONS);
        const reward = weightedRandom(REWARD_OPTIONS);
        const hidden = Math.random() < 0.2;
        switch (option) {
          case 'virusBattle': {
            const pl = Math.ceil(this.level * 4);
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

            const zennyPrize =
              50 +
              Math.ceil(encounterBase.powerLevel) +
              Math.ceil(Math.random() * encounterBase.powerLevel * 2);

            turnOptions.push({
              type: 'virusBattle',
              encounterBaseId: encounterBase.id,
              reward,
              zennyPrize,
              hidden,
            });
            break;
          }
          case 'bossBattle':
            {
              const bossBaseId = weightedRandom(getBossOptions(0, 200));
              const bossBase = getBossBase(bossBaseId);
              const zennyPrize = 25 + bossBase.powerLevel;
              turnOptions.push({
                type: 'bossBattle',
                bossBaseId,
                reward,
                zennyPrize,
                hidden,
              });
            }
            break;
          default: {
            turnOptions.push({
              type: option,
              hidden,
            });
            break;
          }
        }
      }
    }

    if (this.turnCount === 0) {
      this.turnCount = 8 + Math.floor(Math.random() * 3);
    } else {
      this.turnCount--;
    }

    this.roguePage.showTurn(turnOptions);
  }

  selectTurn(turn) {
    this.chosenTurn = turn;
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
