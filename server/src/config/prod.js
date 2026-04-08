import * as dotenv from 'dotenv';
dotenv.config();

export default {
  wsPort: process.env.PORT || '7590',
  apiHost: process.env.API_HOST || 'https://kuma-web.onrender.com',
  sendResults: true,
  maxGames: process.env.MAX_GAMES || 50,
  connectTime: 1000 * 60 * 3,
  mockKuma: false,
  autoAcceptKuma: false,
  logNet: true,
  logBattle: true,
  quickCustom: false,
  startCustom: true,
  checkHand: true,
  checkCustom: true,
};
