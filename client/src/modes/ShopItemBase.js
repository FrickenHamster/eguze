import { SHOP_ITEM_BASES } from './RogueOptions.js';

export default class ShopItemBase {
  constructor(stats) {
    this.id = stats.id;
    this.type = stats.type || 'item';
    this.name = stats.name;
    this.effects = stats.effects || [];
    this.price = stats.price;

    this.sprite = stats.sprite || 'famichiki';

    this.weight = stats.weight || 100;
    this.rank = stats.rank || 10;

    this.description = stats.description || '';

    this.spriteKey = stats.spriteKey || 'yakitori-icon';
  }
}

const shopItemBaseMap = {};
export const initShopItemBases = data => {
  for (const type of data) {
    shopItemBaseMap[type.id] = new ShopItemBase(type);
  }
};

export const getShopItemBase = id => {
  return shopItemBaseMap[id];
};

export const getShopItemOptions = filterFunc => {
  return Object.values(shopItemBaseMap)
    .filter(filterFunc)
    .map(shopItemBase => ({
      value: shopItemBase.id,
      weight: shopItemBase.weight,
    }));
};

export const getChipShopItemOptions = () => {
  return getShopItemOptions(si => si.type === 'chip');
};

export const getDefaultShopItemOptions = () => {
  return getShopItemOptions(si => si.type === 'item');
};
initShopItemBases(SHOP_ITEM_BASES);
