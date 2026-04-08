import http from 'http';

import { getConfig } from '#config';
import GameManager from './game/GameManager';
import WSServer from './WSServer';
// import { createExpressApp } from './app/App';
import { loadLocalStats } from './StatLoader';
import { LOCAL_TICK_TIME } from '#config/gameConstants';
import { createExpressApp } from './app/App';

const config = getConfig();
export default class Main {
  constructor() {
    const wsServer = new WSServer(this, config);
    const wss = wsServer.startSocketServer();
    const httpServer = http.createServer();
    httpServer.listen(config.wsPort);

    this.log(`http server listening on port ${config.wsPort}`);

    httpServer.on('upgrade', (req, soc, head) =>
      wss.handleUpgrade(req, soc, head, ws => wss.emit('connection', ws, req)),
    );

    const app = new createExpressApp(this);

    httpServer.on('request', app);

    this.init();
  }

  async init() {
    await loadLocalStats();
    this.games = [];
    this.freeGames = [];

    this.log(`generating ${config.maxGames} games`);

    for (let i = 0; i < config.maxGames; i++) {
      const game = new GameManager(this, i);
      this.games[i] = game;
      this.freeGames.push(game);
    }
    this.playerGameMap = {};
    //start tick
    this.tick();

    if (config.mockKuma) {
      for (let i = 0; i < config.maxGames; i++) {
        this.initGame({
          players: [
            {
              kumaId: 42069,
              key: '123',
              name: 'Meow Meow BoBo',
            },
            {
              kumaId: 123123,
              key: '321',
              name: 'richboy',
            },
          ],
        });
      }
    }
  }

  initGame(props) {
    const game = this.freeGames.pop();
    if (!game) {
      console.log('no free games');
      return;
    }

    for (const player of props.players) {
      this.playerGameMap[player.kumaId] = game.id;
    }

    this.log(
      `starting game[${game.id}] with players ${props.players
        .map(p => p.kumaId)
        .join(', ')}`,
    );

    game.initGame(props);
    return game.id;
  }

  gameEnded(game, playerKumaIds) {
    this.freeGames.push(game);
    for (const kumaId of playerKumaIds) {
      this.playerGameMap[kumaId] = null;
    }
  }

  playerJoined(props) {
    const { kumaId, socket } = props;
    let gameId = this.playerGameMap[kumaId];
    if (config.autoAcceptKuma) {
      gameId = this.games.find(g => g.state === 'init-game')?.id;
    }

    if (gameId === undefined) {
      console.log(`${kumaId} game not found`);
      socket.close();
      return;
    }
    const game = this.games[gameId];

    const join = game.playerManager.playerJoined(props);
    if (!join) {
      socket.close();
    }
  }

  matchStatus(matchId) {
    const match = this.games.find(g => g.matchId === matchId);
    if (!match) return 'none';
    return 'found';
  }

  tick() {
    const hrtimeMs = () => {
      return Date.now();
    };

    let lastInterval = hrtimeMs();
    let lastDelta = 0;
    let driftOffset = 0;
    let localTick = 0;
    this.lastServerTick = 0;

    const tick = () => {
      const delta = hrtimeMs() - lastInterval;
      /*if (Math.random() < 0.1 && config.logTick)
        console.log('delta', lastDelta, driftOffset);*/
      lastDelta = delta;
      lastInterval = hrtimeMs();

      for (const game of this.games) {
        game.tick();
      }

      const endTime = hrtimeMs();

      localTick++;

      if (delta > LOCAL_TICK_TIME + 3) {
        driftOffset++;
      } else {
        if (Math.random() < 0.1) {
          driftOffset--;
          driftOffset = Math.max(0, driftOffset);
        }
      }
      if (driftOffset > 15 && config.logTick) {
        console.log('offset too large', driftOffset);
      }
      /*let serverOff = Math.max(
        0,
        this.lastServerTick - this.tickCount,
      );*/
      setTimeout(
        tick,
        LOCAL_TICK_TIME - driftOffset - (endTime - lastInterval), // - serverOff,
        //LOCAL_TICK_TIME,
      );

      /* setInterval(() => {
				 const curTime = hrtimeMs();
				 console.log('tick diff', curTime - lastInterval, LOCAL_TICK_TIME)
				 lastInterval = curTime
				 this.bnEngine.logicStep();
			 }, LOCAL_TICK_TIME);
		 }*/
    };

    tick();

    if (config.logTick) {
      setInterval(() => {
        console.log('ticks in last 5 secs', localTick);
        localTick = 0;
      }, 5000);
    }
  }

  log(message) {
    console.log(`[Main]${message}`);
  }
}
