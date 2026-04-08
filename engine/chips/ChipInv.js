import { getRandomChipBase } from './ChipBase.js';

export default class ChipInv {
  constructor() {
    this.chips = [];
  }

  generateRandomInv(size = 30) {
    for (let i = 0; i < size; i++) {
      const chipBase = getRandomChipBase();

      const n = Math.floor(Math.random() * chipBase.codes.length);
      const code = chipBase.codes[n];
      const chip = {
        chipBaseId: chipBase.id,
        code,
      };
      this.chips[i] = chip;
    }
  }

  setChips(chips) {
    this.chips = chips;
  }

  addChip(chipBaseId, code, position) {
    if (position === undefined) {
      this.chips.push({
        chipBaseId,
        code,
      });
    } else {
      this.chips.splice(position, 0, {
        chipBaseId,
        code,
      });
    }
  }

  removeChip(chipBaseId, code) {
    const ind = this.chips.findLastIndex(
      c => c.chipBaseId === chipBaseId && c.code === code,
    );
    if (ind === -1) return;
    this.chips.splice(ind, 1);
  }

  swapChip(position, chip) {
    this.chips.splice(position, 1, chip);
  }

  chipAmounts() {
    const chipAmounts = {};
    for (const chip of this.chips) {
      const key = `${chip.chipBaseId},${chip.code}`;
      if (chipAmounts[key]) {
        chipAmounts[key].amount++;
      } else {
        chipAmounts[key] = {
          chipBaseId: chip.chipBaseId,
          code: chip.code,
          amount: 1,
        };
      }
    }
    return Object.values(chipAmounts);
  }

  sort() {
    this.chips.sort((a, b) => {
      if (a.chipBaseId === b.chipBaseId) {
        return a.code > b.code ? 1 : -1;
      }
      return a.chipBaseId - b.chipBaseId;
    });
  }
}
