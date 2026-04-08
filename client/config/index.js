import dev from './dev.json';
import devOffline from './dev.offline.json';
import alpha from './alpha.json';
import localDist from './local.dist.json';
import prod from './prod.json';

export const getConfig = () => {
  switch (ENV) {
    case 'development':
      return dev;
    case 'devOffline':
      return devOffline;
    case 'alpha':
      return alpha;
    case 'local.dist':
      return localDist;
    case 'prod':
      return prod;
  }
};
