import {
  getChipShopItemOptions,
  getDefaultShopItemOptions,
} from '../ShopItemBase.js';
import { weightedRandom } from 'eguze-engine/utils/random.js';
import { getRandomChipBase } from 'eguze-engine/chips/ChipBase.js';
import {
  getEquipBase,
  getEquipBaseOptions,
  getRandomEquipBase,
} from '../../equips/EquipBase.js';
import { generateChipPack } from '../ChipPack.js';

export default class RogueShop {
  constructor() {}

  generateShop() {
    this.shopItems = [];
    for (let i = 0; i < 6; i++) {
      const typeOptions = [
        {
          value: 'chipPack',
          weight: 60,
        },
        {
          value: 'chip',
          weight: 100,
        },
        {
          value: 'item',
          weight: 150,
        },
        {
          value: 'equip',
          weight: 100,
        },
      ];

      const type = weightedRandom(typeOptions);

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

        case 'chipPack': {
          const count = 3 + Math.floor(Math.random() * 4);
          const chipPack = generateChipPack({ count });
          this.shopItems.push({
            shopItemBaseId: 301,
            type: 'chipPack',
            chipPack,
            price: Math.floor(chipPack.value - 10 + 20 * Math.random()),
          });
          break;
        }

        case 'equip': {
          //const equipBase = getRandomEquipBase()
          const equipBaseId = weightedRandom(
            getEquipBaseOptions({ pl: 150, variance: 100 }),
          );
          const equipBase = getEquipBase(equipBaseId);

          this.shopItems.push({
            shopItemBaseId: 300,
            equipBaseId: equipBaseId,
            price:
              25 +
              equipBase.powerLevel * 2 +
              Math.floor(Math.random() * equipBase.powerLevel * 2),
            // price: 20,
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
    }

    return this.shopItems;
  }
}
