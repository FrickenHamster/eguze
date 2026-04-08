import { getRandomChipBase } from 'eguze-engine/chips/ChipBase.js';

export const generateChipPack = ({ count = 5 } = {}) => {
  const chips = [];

  let value = 0;

  for (let i = 0; i < count; i++) {
    const chipBase = getRandomChipBase();

    const n = Math.floor(Math.random() * chipBase.codes.length);
    const code = chipBase.codes[n];

    chips.push({
      chipBaseId: chipBase.id,
      code,
    });
    value += chipBase.value;
  }

  return {
    value,
    chips,
    name: 'Normal Chip Pack',
  };
};
