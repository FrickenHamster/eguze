import { getConfig } from '#config';
import { initBulletBases } from 'eguze-engine/bullet/BulletBase.js';
import { initChipBases } from 'eguze-engine/chips/ChipBase.js';
import { initVirusBases } from 'eguze-engine/viruses/VirusBase.js';
import { initWidgetBases } from 'eguze-engine/widgets/WidgetBase.js';
import { initEncounterBases } from 'eguze-engine/encounters/EncounterBase.js';

const config = getConfig();

export const loadStats = async () => {
  await loadBulletStats();
  await loadChipStats();
  await loadVirusStats();
  await loadWidgetStats();
  await loadEncounterStats();
};

const loadBulletStats = async () => {
  return new Promise((resolve, reject) => {
    fetch(`${config.statsLocation}/bulletBases.json`)
      .then(resp => resp.json())
      .then(data => {
        initBulletBases(data.data);

        return resolve(data);
      })
      .catch(err => reject(err));
  });
};

const loadChipStats = async () => {
  return new Promise((resolve, reject) => {
    fetch(`${config.statsLocation}/chipBases.json`)
      .then(resp => resp.json())
      .then(data => {
        initChipBases(data.data);

        return resolve(data);
      })
      .catch(err => reject(err));
  });
};

const loadVirusStats = async () => {
  return new Promise((resolve, reject) => {
    fetch(`${config.statsLocation}/virusBases.json`)
      .then(resp => resp.json())
      .then(data => {
        initVirusBases(data.data);

        return resolve(data);
      })
      .catch(err => reject(err));
  });
};

const loadWidgetStats = async () => {
  return new Promise((resolve, reject) => {
    fetch(`${config.statsLocation}/widgetBases.json`)
      .then(resp => resp.json())
      .then(data => {
        initWidgetBases(data.data);

        return resolve(data);
      })
      .catch(err => reject(err));
  });
};

const loadEncounterStats = async () => {
  return new Promise((resolve, reject) => {
    fetch(`${config.statsLocation}/encounterBases.json`)
      .then(resp => resp.json())
      .then(data => {
        initEncounterBases(data.data);

        return resolve(data);
      })
      .catch(err => reject(err));
  });
};
