import 'normalize.css';

import GameManager from './GameManager.js';
import { getConfig } from '#config';

const config = getConfig();

if (config.autoAttachGame) {
  const gameManager = new GameManager();
  console.log('attaching', MODE);
  gameManager.attachGame({
    targetId: 'game-container',
    connectionMode: config.connectionMode,
    kumaId: Math.floor(Math.random() * 10000),
    key: 'big bobo',
    enemyId: ENEMY_ID,
    mode: MODE,
  });
} else {
  window.attachGame = ({
    targetId,
    serverHost,
    kumaId,
    key,
    name,
    mode,
    connectionMode,
    matchType,
    enemyId,
  }) => {
    const gameManager = new GameManager();
    console.log('manual attaching');
    gameManager.attachGame({
      targetId,
      serverHost,
      kumaId,
      key,
      name,
      mode,
      connectionMode,
      matchType,
      enemyId,
    });
  };
}
