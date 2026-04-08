import { getRandomChipBase } from './ChipBase';

export class ChipFolder {
  constructor(config, handSize = 5) {
    this.handSize = handSize;
    this.config = config;
    this.reset();
  }

  reset() {
    this.chips = [];
    this.hand = [];
    this.naviChips = [];
  }

  generateRandomFolder() {
    for (let i = 0; i < 30; i++) {
      const chipBase = getRandomChipBase();

      const n = Math.floor(Math.random() * chipBase.codes.length);
      const code = chipBase.codes[n];
      const chip = {
        id: i,
        chipBaseId: chipBase.id,
        code,
      };
      this.chips[i] = chip;
    }
  }
  setChips(chips) {
    this.chips = chips.map((c, ind) => ({
      id: ind,
      ...c,
    }));
  }

  randomizeFolder() {
    shuffleArray(this.chips);
  }

  drawHand() {
    this.hand = this.chips.slice(0, this.handSize);
    this.chips = this.chips.slice(this.handSize);
    this.hand[0].chipBaseId = 22;
    /*this.hand[1].chipBaseId = 501;*/
  }

  fillHand() {
    for (let i = 0; i < this.handSize; i++) {
      if (!this.hand[i]) {
        this.hand[i] = this.chips.pop();
      }
    }
  }

  setHand(chips) {
    this.hand = chips;
  }

  chooseNaviChips(chosenChipIds) {
    this.naviChips = [];
    const chips = chosenChipIds.map(id => this.hand.find(h => h.id === id));
    if (this.config.checkHand && !this.checkCustomChips(chips)) {
      return false;
    }

    for (const chosenId of chosenChipIds) {
      const ind = this.hand.findIndex(c => c.id === chosenId);
      if (ind === -1) continue;
      this.naviChips.push(this.hand[ind]);

      this.hand.splice(ind, 1);
    }

    return true;
  }

  checkCustomChips(chips) {
    const uniqueChipIdMap = {};
    const uniqueChipCodeMap = {};

    for (const chosen of chips) {
      uniqueChipIdMap[chosen.chipBaseId] = true;
      if (chosen.code !== '*') uniqueChipCodeMap[chosen.code] = true;
    }
    const uniqueChipIds = Object.keys(uniqueChipIdMap);
    const uniqueChipCodes = Object.keys(uniqueChipCodeMap);

    if (uniqueChipIds.length > 1 && uniqueChipCodes.length > 1) {
      return false;
    }
    return true;
  }
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
