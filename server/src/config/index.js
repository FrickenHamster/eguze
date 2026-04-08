import dev from './dev';
import alpha from './alpha';
import local from './local';
import prod from './prod';

export const getConfig = () => {
  switch (ENV) {
    case 'development':
      return dev;
    case 'alpha':
      return alpha;
    case 'local':
      return local;
    case 'prod':
      return prod;
  }
};
