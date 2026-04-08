import bulletBases from './stats/bulletBases.json';
import chipBases from './stats/chipBases.json';
import virusBases from './stats/virusBases.json';
import widgetBases from './stats/widgetBases.json';

import { initChipBases } from 'eguze-engine/chips/ChipBase';
import { initBulletBases } from 'eguze-engine/bullet/BulletBase';
import { initVirusBases } from 'eguze-engine/viruses/VirusBase';
import { initWidgetBases } from 'eguze-engine/widgets/WidgetBase';

export const loadLocalStats = async () => {
  await loadBulletStats();
  await loadChipBases();
  await loadVirusBases();
  await loadWidgetBases();
};

const loadBulletStats = async () => {
  initBulletBases(bulletBases.data);
};

const loadChipBases = async () => {
  initChipBases(chipBases.data);
};

const loadVirusBases = async () => {
  initVirusBases(virusBases.data);
};

const loadWidgetBases = async () => {
  initWidgetBases(widgetBases.data);
};
