import { Player } from './Player';
import { createBufferFromProtocol } from '#net';
import { Protocol } from 'eguze-common/protocol';

import { getConfig } from '#config';

const config = getConfig();

const MAX_PLAYERS = 10;

export default class PlayerManager {
  constructor(gameManager) {
    this.gameManager = gameManager;
    this.playerPool = [];
    this.playerMap = {};
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const player = new Player(this, i);
      this.playerPool.push(player);
      this.playerMap[i] = player;
    }

    this.gamePlayers = [];
    this.activePlayers = [];
  }

  initGame(players) {
    for (const player of players) {
      this.addPlayer(player);
    }
  }

  reset() {
    for (const player of this.activePlayers) {
      player.close();
    }

    this.activePlayers = [];
    this.playerPool = Object.values(this.playerMap);
    for (const player of this.playerPool) {
      player.reset();
    }
    this.gamePlayers = [];
  }

  init() {
    this.players = [];
  }

  addPlayer(props) {
    const player = this.playerPool.pop();

    player.init({ ...props });

    this.gamePlayers.push(player);

    return player;
  }

  playerJoined({ kumaId, key, socket }) {
    let player = Object.values(this.playerMap).find(p => p.kumaId === kumaId);

    if (config.autoAcceptKuma && !player) {
      player = this.gamePlayers.find(p => !p.active && p.state === 'initial');
    }

    if (!player) {
      this.log(`no player for ${kumaId}`);
      return false;
    }
    if (!config.autoAcceptKuma && key !== player.key) {
      this.log(`invalid key for ${kumaId}`);
      return false;
    }
    if (!player) return false;

    player.join(socket);

    this.activePlayers.push(player);

    if (this.activePlayers.length >= 2) {
      this.gameManager.bothPlayersJoined();
    }
    return true;
  }

  playerDisconnected(player) {
    const ind = this.activePlayers.indexOf(player);
    if (ind === -1) {
      console.error('disconnecting player not found', ind);
      return;
    }

    this.activePlayers.splice(ind, 1);

    this.playerPool.push(player);

    this.gameManager.endGame(this.activePlayers[0]?.id);
  }

  sendPlayerChatReceived(playerId, message) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.PLAYER_CHAT_RECEIVED, {
        playerId,
        message,
      }),
    );
  }

  sendBattleStart({ naviDatas }) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.BATTLE_START, {
        naviDatas,
      }),
    );
  }

  sendBattleEnd(winnerId) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.BATTLE_END, {
        winnerId,
      }),
    );
  }

  sendStartMoveTo(data) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.START_MOVE_TO, data),
    );
  }

  sendShootBuster(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.SHOOT_BUSTER, data));
  }

  sendStartCharge(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.START_CHARGE, data));
  }

  sendChargeComplete(data) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.CHARGE_COMPLETE, data),
    );
  }

  sendShootCharge(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.SHOOT_CHARGE, data));
  }

  sendUseChip(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.USE_CHIP, data));
  }

  sendSpawnBullet(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.SPAWN_BULLET, data));
  }

  sendDeactivateBullet(data) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.DEACTIVATE_BULLET, data),
    );
  }

  sendTriggerBullet(data) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.TRIGGER_BULLET, data),
    );
  }

  sendSpawnWidget(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.SPAWN_WIDGET, data));
  }

  sendTriggerWidget(data) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.TRIGGER_WIDGET, data),
    );
  }

  sendTakeDamage(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.TAKE_DAMAGE, data));
  }

  sendEntityHeal(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.ENTITY_HEAL, data));
  }

  sendEntityStun(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.ENTITY_STUN, data));
  }

  sendEntityDie(data) {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.ENTITY_DIE, data));
  }

  sendChangeTilesType(data) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.CHANGE_TILES_TYPE, data),
    );
  }

  sendChangeTileTeam(data) {
    this.sendBufferToAll(
      createBufferFromProtocol(Protocol.CHANGE_TILES_TEAM, data),
    );
  }

  sendStartDim() {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.START_DIM, {}));
  }

  sendDimOver() {
    this.sendBufferToAll(createBufferFromProtocol(Protocol.DIM_OVER, {}));
  }

  sendBufferToAll(buffer) {
    this.activePlayers.forEach(player => {
      player.sendBuffer(buffer);
    });
  }

  sendBufferToAllExcept(buffer, skipId) {
    this.activePlayers.forEach(player => {
      if (skipId !== player.id) player.sendBuffer(buffer);
    });
  }

  getPlayer(playerId) {
    return this.playerMap[playerId];
  }

  getSyncData(exceptId) {
    return this.gamePlayers
      .filter(p => p.id !== exceptId)
      .map(p => p.getSyncData());
  }

  log(message) {
    console.log(`[PlayerManager]${message}`);
  }
}
