import * as dotenv from 'dotenv';
dotenv.config();

export default {
  serverHost: process.env.SERVER_HOST || 'localhost://',
  wsPort: process.env.WS_PORT || '8945',
  apiHost: process.env.API_HOST || 'http://localhost:3005',
  sendResults: false,
  maxGames: process.env.MAX_GAMES || 2,
  mockKuma: true,
  autoAcceptKuma: true,
  resetOnPlayerLeave: true,
  logNet: true,
  logTick: false,
  logBattle: true,
  quickCustom: true,
  startCustom: true,
  checkHand: true,
  checkCustom: false,
};
