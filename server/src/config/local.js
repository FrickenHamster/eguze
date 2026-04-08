import * as dotenv from 'dotenv';
dotenv.config();

export default {
  wsPort: process.env.WS_PORT || '7590',
  apiHost: process.env.API_HOST || 'http://localhost:3005',
  sendResults: true,
  maxGames: process.env.MAX_GAMES || 5,
  connectTime: 1000 * 60 * 1,
  mockKuma: false,
  autoAcceptKuma: false,
  logNet: true,
  logBattle: true,
  quickCustom: false,
  startCustom: true,
  checkHand: true,
  checkCustom: true,
};
