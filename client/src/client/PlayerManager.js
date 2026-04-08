import Player from './Player';

import { MAX_PLAYERS } from '#config/gameConstants';

export default class PlayerManager {
  constructor(manager) {
    this.manager = manager;
    this.playerPool = [];
    this.playerMap = {};
    for (let i = 0; i < MAX_PLAYERS; i++) {
      this.playerPool.push(new Player(this, i));
    }
    this.activePlayers = [];
  }

  init() {
    this.players = [];
  }

  addPlayer(props) {
    const { playerId, self } = props;
    if (this.playerMap[playerId]) {
      console.error('adding player that already exists');
    }
    if (this.playerPool.length === 0) return;
    const player = this.playerPool.pop();
    player.init(props);
    this.playerMap[props.playerId] = player;
    this.activePlayers.push(player);

    if (self) this.selfPlayer = player;

    return player;
  }

  playerLeft(playerId) {
    const player = this.playerMap[playerId];
    if (!player) {
      console.error('player left, not found', playerId);
    }
    delete this.playerMap[playerId];
    player.leave();
  }

  syncPlayers(playerData) {
    for (const data of playerData) {
      this.addPlayer({
        playerId: data.id,
        name: data.name,
      });
    }
  }
}
