import { Protocol } from 'eguze-common/protocol';
import { createBufferFromProtocol, decodeProtocol } from '#net';
import { getConfig } from '#config';

const config = getConfig();

export class Player {
  constructor(manager, id) {
    this.manager = manager;
    this.id = id;
    this.active = false;
  }

  init({ kumaId, key, name, team }) {
    this.kumaId = kumaId;
    this.key = key;
    this.name = name;
    this.team = team;

    this.active = false;
    this.state = 'initial';
    this.log(`initialized player kumaId:${kumaId} name:${name}`);
  }

  reset() {
    this.state = 'initial';
    this.active = false;

    this.kumaId = null;
    this.key = null;
    this.name = null;
  }

  join(socket) {
    this.socket = socket;
    socket.onmessage = this.handleMessage;
    socket.onclose = this.disconnect;

    this.state = 'connected';
    this.active = true;

    this.sendPlayerInfo();
  }

  handleMessage = message => {
    const json = decodeProtocol(message.data);

    if (config.logNet && json.protocol !== Protocol.PING) {
      this.log('got message', json);
    }

    switch (json.protocol) {
      case Protocol.PLAYER_CHAT: {
        this.manager.sendPlayerChatReceived(this.id, json.message);
        break;
      }
      case Protocol.MOVE_TO: {
        this.manager.gameManager.moveNavi(json.naviId, json.gridX, json.gridY);
        break;
      }
      case Protocol.ORDER_BUSTER: {
        this.manager.gameManager.orderBuster(json.naviId);
        break;
      }
      case Protocol.ORDER_CHARGE: {
        this.manager.gameManager.orderCharge(json.naviId);
        break;
      }
      case Protocol.ORDER_CHIP: {
        this.manager.gameManager.orderChip(this.id);
        break;
      }
      case Protocol.ORDER_CUSTOM: {
        this.manager.gameManager.startCustom();
        break;
      }
      case Protocol.CHOOSE_CUSTOM: {
        this.manager.gameManager.chooseCustom(this.id, json.chipIds);
        break;
      }
      case Protocol.PING: {
        this.sendPing(json.time);
        break;
      }
    }
  };

  disconnect = () => {
    if (this.state !== 'connected') return;
    this.log('disconnected');
    this.active = false;
    this.state = 'disconnected';
    this.manager.playerDisconnected(this);
  };

  close() {
    this.socket.close();
  }

  sendPlayerInfo() {
    const buffer = createBufferFromProtocol(Protocol.SYNC_PLAYERS, {
      selfId: this.id,
      team: this.team,
      players: this.manager.getSyncData(this.id),
    });
    this.sendBuffer(buffer);
  }

  sendOpenCustom(chips) {
    const buffer = createBufferFromProtocol(Protocol.OPEN_CUSTOM, {
      chips,
    });
    this.sendBuffer(buffer);
  }

  sendCustomDone(chips) {
    const buffer = createBufferFromProtocol(Protocol.CUSTOM_DONE, {
      chips,
    });
    this.sendBuffer(buffer);
  }

  sendPing(time) {
    const buffer = createBufferFromProtocol(Protocol.PING, {
      time,
    });
    this.sendBuffer(buffer);
  }

  sendBuffer(buffer) {
    if (!this.active) {
      this.log('sending buffer when not active', buffer);
      return;
    }
    this.socket.send(buffer);
  }

  getSyncData() {
    return {
      id: this.id,
      name: this.name,
      team: this.team,
    };
  }

  log(...msgs) {
    console.log(`Player[${this.id},${this.kumaId}]:`, ...msgs);
  }
}
