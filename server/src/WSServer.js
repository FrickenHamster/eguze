import { WebSocketServer } from 'ws';
import { decodeProtocol } from '#net';
import { Protocol } from 'eguze-common/protocol';

const LOG_PACKETS = true;

export default class WSServer {
  constructor(main, config) {
    this.main = main;
    this.config = config;
  }

  startSocketServer() {
    this.socketServer = new WebSocketServer({ noServer: true });

    this.log(`Server started on port ${this.config.wsPort}`);
    this.socketServer.on('connection', (ws, req) => {
      let verified = false;

      this.log(`new ws connection from ${ws._socket.remoteAddress}`);
      setTimeout(() => {
        if (!verified) {
          this.log('not verified closing');
          ws.close();
        }
      }, 5000);
      ws.onmessage = message => {
        const json = decodeProtocol(message.data);
        if (LOG_PACKETS) {
          this.log(`received ${JSON.stringify(json)}`);
        }
        const protocol = json.protocol;
        if (protocol === Protocol.JOIN) {
          verified = true;

          this.main.playerJoined({
            kumaId: json.kumaId,
            key: json.key,
            socket: ws,
          });
        }
      };
    });
    return this.socketServer;
  }

  log(message) {
    console.log(`[WS]${message}`);
  }
}
