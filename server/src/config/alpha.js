import * as dotenv from 'dotenv';
dotenv.config();

export default {
  serverHost: process.env.SERVER_HOST || 'localhost://',
  wsPort: process.env.WS_PORT || '7584',
  sendResults: false,
  itemSource: 'local',
  mockKuma: true,
  autoAcceptKuma: true,
  logNet: true,
  autoBattle: null,
  logBattle: true,
  autoDraft: false,
  draftTeamSize: 6,
  quickBattle: false,
  matchType: process.env.MATCH_TYPE || 'draft',
};
