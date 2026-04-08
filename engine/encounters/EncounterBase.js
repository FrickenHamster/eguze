import { getTagViruses, getVirusBase } from '../viruses/VirusBase.js';

export default class EncounterBase {
  constructor(stats) {
    this.id = stats.id;
    this.viruses = stats.viruses;

    this.widgets = stats.widgets || [];

    let highPL = 0;
    let ind = -1;
    for (let i = 0; i < this.viruses.length; i++) {
      let v = this.viruses[i];
      const virusBase = getVirusBase(v.virusBaseId);
      if (virusBase.powerLevel > highPL) {
        highPL = virusBase.powerLevel;
        ind = i;
      }
    }
    const rest = [...this.viruses].splice(ind, 1);
    this.powerLevel = rest.reduce((accu, v) => {
      const virusBase = getVirusBase(v.virusBaseId);
      return accu + Math.ceil(virusBase.powerLevel / 2);
    }, highPL);
  }
}

const encounterBaseMap = {};
export const initEncounterBases = data => {
  for (const type of data) {
    switch (type.type) {
      case 'template':
        addTemplate(type);
        break;
      default:
        encounterBaseMap[type.id] = new EncounterBase(type);
        break;
    }
  }
};

const addTemplate = template => {
  const tagViruses = {};

  for (const virus of template.viruses) {
    if (!tagViruses[virus.tag]) {
      tagViruses[virus.tag] = getTagViruses(virus.tag);
    }
  }

  let maxViruses, maxVirusCount, maxTag;

  for (const vv of template.viruses) {
    if (vv.pivot) {
      maxTag = vv.tag;
      maxViruses = tagViruses[vv.tag];
      maxVirusCount = tagViruses[vv.tag].length;
    }
  }
  if (!maxViruses) {
    const tagVirusList = Object.values(tagViruses);
    maxVirusCount = tagVirusList.reduce((accu, cur) => {
      return Math.max(accu, cur.length);
    }, 0);
    maxViruses = tagVirusList.find(t => t.length === maxVirusCount);
  }

  for (let i = 0; i < maxVirusCount; i++) {
    const baseVirus = getVirusBase(maxViruses[i]);
    const viruses = [];

    for (const vv of template.viruses) {
      let chosenVirus;
      if (vv.virusBaseId) {
        chosenVirus = getVirusBase(vv.virusBaseId);
      } else {
        chosenVirus = tagViruses[vv.tag]
          .map(tv => getVirusBase(tv))
          .reduce((accu, cur) => {
            if (!accu) return cur;
            const aDiff = Math.abs(accu.powerLevel - baseVirus.powerLevel);
            const cDiff = Math.abs(cur.powerLevel - baseVirus.powerLevel);
            if (cDiff < aDiff) {
              return cur;
            } else {
              return accu;
            }
          });
        viruses.push({
          virusBaseId: chosenVirus.id,
          gridX: vv.gridX,
          gridY: vv.gridY,
        });
      }
    }
    const id = template.id * 100000 + i;
    const encounterData = {
      id,
      viruses,
      widgets: template.widgets,
    };
    encounterBaseMap[id] = new EncounterBase(encounterData);
  }
};

export const getEncounterBase = id => {
  console.log('huhbobo', id, encounterBaseMap);
  return encounterBaseMap[id];
};

export const getRandomEncounterBase = () => {
  const encounterBases = Object.values(encounterBaseMap);
  const n = Math.floor(Math.random() * encounterBases.length);
  return encounterBases[n];
};

export const getEncounterOptions = ({ minPL, maxPL, pl, variance }) => {
  const spread = 30;

  return Object.values(encounterBaseMap)
    .filter(b => b.powerLevel >= minPL && b.powerLevel <= maxPL)
    .map(b => {
      const weight =
        20 +
        variance * Math.max(0, (spread - Math.abs(pl - b.powerLevel)) / spread);

      return {
        value: b.id,
        weight,
      };
    });
};
