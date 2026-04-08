import { getEquipBase } from '../equips/EquipBase.js';

const DEFAULT_NAVI_DATA = {
  health: 100,
  maxHealth: 100,
  busterPower: 100,
  moveSpeed: 5,
  chargeSpeed: 0,
  chargeType: 'normal',
  handSize: 5,
};

export default class NaviGear {
  constructor() {}

  init() {
    this.attachPoints = ['weapon', 'body', 'feet', 'charm', 'head'];
    this.equipments = [];

    this.naviData = {
      ...DEFAULT_NAVI_DATA,
    };

    this.buffs = [];
  }

  getNaviData() {
    return this.naviData;
  }

  equip(equipBaseId) {
    const equipBase = getEquipBase(equipBaseId);

    this.equipments = this.equipments.filter(
      e => equipBase.attach !== getEquipBase(e.equipBaseId).attach,
    );
    this.equipments.push({
      equipBaseId,
    });

    this.recalculateNaviData();
  }

  unequip(equipBaseId) {
    const ind = this.equipments.findIndex(e => e.equipBaseId === equipBaseId);
    if (ind === -1) return;
    this.equipments.splice(ind, 1);
    this.recalculateNaviData();
  }

  addBuff(buff) {
    this.buffs.push({
      type: buff.buffType,
      combatLimit: buff.combatLimit,
      amount: buff.amount,
    });
    this.recalculateNaviData();
  }

  combatOver() {
    this.buffs = this.buffs
      .filter(b => {
        return b.combatLimit !== 1;
      })
      .map(b => {
        if (b.combatLimit > 1) {
          b.combatLimit--;
        }
        return b;
      });

    this.recalculateNaviData();
  }

  recalculateNaviData() {
    const healthPercent = this.naviData.health / this.naviData.maxHealth;
    this.naviData = {
      ...DEFAULT_NAVI_DATA,
    };

    const buffs = [];

    for (const equipment of this.equipments) {
      const equipBase = getEquipBase(equipment.equipBaseId);
      for (const effect of equipBase.effects) {
        switch (effect.type) {
          case 'maxHealth': {
            this.naviData.maxHealth += effect.amount;
            break;
          }
          case 'busterPower': {
            this.naviData.busterPower += effect.amount;
            break;
          }
          case 'moveSpeed': {
            this.naviData.moveSpeed += effect.amount;
            break;
          }
          case 'chargeType': {
            this.naviData.chargeType = effect.chargeType;
            this.naviData.chargeDamage = effect.damage;
            break;
          }
          case 'handSize': {
            this.naviData.handSize += effect.amount;
            break;
          }
          case 'buff': {
            buffs.push({
              buffType: effect.buffType,
            });
            break;
          }
        }
      }
    }

    for (const buff of this.buffs) {
      switch (buff.type) {
        case 'maxHealth': {
          this.naviData.maxHealth += buff.amount;
          break;
        }
        case 'busterPower': {
          this.naviData.busterPower += buff.amount;
          break;
        }
      }
    }

    this.naviData.health = Math.ceil(this.naviData.maxHealth * healthPercent);
    this.naviData.buffs = buffs;
  }
}
