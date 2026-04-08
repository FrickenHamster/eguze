import { Protocol } from 'eguze-common/protocol';

import { createBufferFromProtocol, decodeProtocol } from '#net';
import { getConfig } from '#config';

const config = getConfig();

export default class Client {
  constructor(gameManager) {
    this.gameManager = gameManager;
    this.state = 'initial';
  }

  connect(host, name) {
    this.log(`connecting to host ${host}`);
    this.state = 'connecting';

    this.name = name || getRandomName();
    this.socket = new WebSocket(host);
    this.socket.binaryType = 'arraybuffer';
    this.socket.onopen = () => {
      this.log(`connected to host ${host}`);

      this.sendJoin();
    };
    this.socket.onmessage = this.handleMessage;
    this.socket.onclose = () => {
      this.gameManager.disconnected();
    };
  }

  handleMessage = message => {
    const json = decodeProtocol(message.data);
    if (config.logNet && json.protocol !== Protocol.PING) {
      this.log(json);
    }
    switch (json.protocol) {
      case Protocol.SYNC_PLAYERS: {
        this.gameManager.playerManager.addPlayer({
          self: true,
          playerId: json.selfId,
          name: this.name,
          team: json.team,
        });
        this.gameManager.playerManager.syncPlayers(json.players);

        this.state = 'ready';
        break;
      }

      case Protocol.PLAYER_JOINED: {
        this.gameManager.playerManager.addPlayer({
          playerId: json.id,
          name: json.name,
        });
        break;
      }

      case Protocol.PLAYER_CHAT_RECEIVED: {
        const player = this.gameManager.playerManager.playerMap[json.playerId];
        this.gameManager.chatManager.addChatMessage(player.name, json.message);
        break;
      }

      case Protocol.BATTLE_START: {
        this.gameManager.startBattle(json);
        break;
      }

      case Protocol.BATTLE_END: {
        this.gameManager.battleEnd(json.winnerId);
        break;
      }

      case Protocol.START_MOVE_TO: {
        const navi =
          this.gameManager.gameWorld.bnEngine.naviManager.naviMap[json.naviId];
        navi.moveTo(json.gridX, json.gridY, true);
        break;
      }

      case Protocol.SHOOT_BUSTER: {
        const navi =
          this.gameManager.gameWorld.bnEngine.naviManager.naviMap[json.naviId];
        navi.busterShot();
        break;
      }

      case Protocol.START_CHARGE:
        {
          const navi =
            this.gameManager.gameWorld.bnEngine.naviManager.naviMap[
              json.naviId
            ];
          navi.startCharging();
        }
        break;

      case Protocol.CHARGE_COMPLETE:
        {
          const navi =
            this.gameManager.gameWorld.bnEngine.naviManager.naviMap[
              json.naviId
            ];
          navi.completeCharge();
        }
        break;

      case Protocol.SHOOT_CHARGE:
        {
          const navi =
            this.gameManager.gameWorld.bnEngine.naviManager.naviMap[
              json.naviId
            ];
          navi.chargeShot();
        }
        break;

      case Protocol.USE_CHIP: {
        const navi =
          this.gameManager.gameWorld.bnEngine.naviManager.naviMap[json.naviId];
        navi.useChip();
        break;
      }

      case Protocol.SPAWN_BULLET: {
        this.gameManager.gameWorld.bnEngine.bulletManager.spawnBullet(json);
        break;
      }

      case Protocol.DEACTIVATE_BULLET: {
        this.gameManager.gameWorld.bnEngine.bulletManager.deactivateBullet(
          json.bulletId,
        );
        break;
      }

      case Protocol.TRIGGER_BULLET: {
        const bullet =
          this.gameManager.gameWorld.bnEngine.bulletManager.bulletMap[
            json.bulletId
          ];
        bullet.trigger();
        break;
      }

      case Protocol.SPAWN_WIDGET: {
        this.gameManager.gameWorld.bnEngine.widgetManager.spawnWidget(json);
        break;
      }

      case Protocol.TRIGGER_WIDGET: {
        const widget =
          this.gameManager.gameWorld.bnEngine.widgetManager.widgetMap[
            json.widgetId
          ];
        widget.trigger();
        break;
      }

      case Protocol.OPEN_CUSTOM: {
        this.gameManager.gameWorld.chipsActorManager.showNetHand(json.chips);
        this.gameManager.gameWorld.state = 'custom';
        this.gameManager.gameWorld.bnEngine.resetCustom();
        break;
      }

      case Protocol.CUSTOM_DONE: {
        this.gameManager.gameWorld.setNetNaviChips(json.chips);
        this.gameManager.gameWorld.resumeBattle();
        break;
      }

      case Protocol.TAKE_DAMAGE: {
        const navi =
          this.gameManager.gameWorld.bnEngine.naviManager.naviMap[json.naviId];
        navi.setHealth(json.health);
        break;
      }

      case Protocol.ENTITY_STUN: {
        const entity =
          this.gameManager.gameWorld.bnEngine.entityManager.entityMap[
            json.entityId
          ];
        entity.stun(json.duration);
        break;
      }

      case Protocol.ENTITY_HEAL: {
        const entity =
          this.gameManager.gameWorld.bnEngine.entityManager.entityMap[
            json.entityId
          ];

        console.log('got heal', entity, entity.id);
        entity.setHealth(json.health);
        break;
      }

      case Protocol.ENTITY_DIE: {
        const entity =
          this.gameManager.gameWorld.bnEngine.entityManager.entityMap[
            json.entityId
          ];
        entity.die();
        break;
      }

      case Protocol.CHANGE_TILES_TYPE: {
        for (const tileChange of json.tiles) {
          this.gameManager.gameWorld.bnEngine.grid.setTileType(
            tileChange.gridX,
            tileChange.gridY,
            tileChange.type,
          );
        }
        break;
      }

      case Protocol.CHANGE_TILES_TEAM: {
        this.gameManager.gameWorld.bnEngine.grid.changeTilesTeam(
          json.tiles,
          json.team,
        );
        break;
      }

      case Protocol.START_DIM: {
        this.gameManager.gameWorld.bnEngine.dim([]);
        break;
      }

      case Protocol.DIM_OVER: {
        this.gameManager.gameWorld.bnEngine.unDim();
        break;
      }

      case Protocol.PING: {
        const now = Date.now() % 999999;
        this.gameManager.gameWorld.pingText.text = `ping: ${now - json.time}`;
      }
    }
  };

  sendJoin() {
    const buffer = createBufferFromProtocol(
      Protocol.JOIN,
      this.gameManager.kumaData,
    );
    this.sendBuffer(buffer);
  }

  sendPlayerChat(message) {
    const buffer = createBufferFromProtocol(Protocol.PLAYER_CHAT, { message });
    this.sendBuffer(buffer);
  }

  sendMoveTo(naviId, gridX, gridY) {
    const buffer = createBufferFromProtocol(Protocol.MOVE_TO, {
      naviId,
      gridX,
      gridY,
    });
    this.sendBuffer(buffer);
  }

  sendOrderBuster(naviId) {
    const buffer = createBufferFromProtocol(Protocol.ORDER_BUSTER, {
      naviId,
    });
    this.sendBuffer(buffer);
  }

  sendOrderCharge(naviId) {
    const buffer = createBufferFromProtocol(Protocol.ORDER_CHARGE, {
      naviId,
    });
    this.sendBuffer(buffer);
  }

  sendOrderChip() {
    const buffer = createBufferFromProtocol(Protocol.ORDER_CHIP, {});
    this.sendBuffer(buffer);
  }

  sendOrderCustom() {
    const buffer = createBufferFromProtocol(Protocol.ORDER_CUSTOM, {});
    this.sendBuffer(buffer);
  }

  sendChooseCustom(chipIds) {
    const buffer = createBufferFromProtocol(Protocol.CHOOSE_CUSTOM, {
      chipIds,
    });
    this.sendBuffer(buffer);
  }

  sendPing() {
    const buffer = createBufferFromProtocol(Protocol.PING, {
      time: Date.now() % 999999,
    });
    this.sendBuffer(buffer);
  }

  sendBuffer(buffer) {
    if (!this.socket) {
      console.error('trying to send buffer when no connection');
    }
    try {
      this.socket.send(buffer);
    } catch (e) {
      console.error('error sending buffer', e);
    }
  }
  log = msg => {
    console.log('Client', msg);
  };
}

export const getRandomName = () => {
  const nn = Math.floor(Math.random() * 5);
  const nonce = Math.floor(Math.random() * 999);
  switch (nn) {
    case 0:
      return 'Piske' + nonce;
    case 1:
      return 'Usagi' + nonce;
    case 2:
      return 'Brown' + nonce;
    case 3:
      return 'Sally' + nonce;
    case 4:
      return 'Edward' + nonce;
  }
};
