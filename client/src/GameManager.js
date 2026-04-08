import { Application, Container, Graphics, Text } from 'pixi.js';
import { preloadGame } from '../preloader.js';
import { LOCAL_TICK_TIME } from '#config/gameConstants';
import GameKeys from '../GameKeys.js';

import Client from './client/Client.js';
import { getConfig } from '#config';
import GameWorld from './GameWorld.js';
import { loadStats } from '../StatLoader.js';
import PlayerManager from './client/PlayerManager.js';
import { ChatManager } from './chat/ChatManager.js';
import FolderBuilder from './library/FolderBuilder.js';
import RogueMode from './modes/RogueMode.js';
import RoguePage from './modes/RoguePage.js';
import { ToastManager } from './ui/ToastManager.js';

const config = getConfig();

export default class GameManager {
  constructor() {}

  async attachGame({
    targetId,
    serverHost,
    kumaId,
    key,
    name,
    mode,
    connectionMode,
    enemyId,
  }) {
    this.connectionMode = connectionMode;
    this.mode = mode;

    this.app = new Application({
      width: 800,
      height: 600,
      transparent: false,
    });

    this.app.renderer.backgroundColor = 0x887755;

    this.kumaData = {
      kumaId,
      key,
    };

    this.rogueMode = new RogueMode(this);
    this.roguePage = new RoguePage(this, this.app.stage);

    console.log('modbobo', mode);

    this.folderBuilder = new FolderBuilder(this, this.app.stage);

    this.chatManager = new ChatManager();

    this.playerManager = new PlayerManager(this);

    this.uiLayer = new Container();
    this.app.stage.addChild(this.uiLayer);
    this.toastManager = new ToastManager(this.uiLayer);

    this.client = new Client(this);

    const gameContainer = document.getElementById(targetId);
    gameContainer.appendChild(this.app.view);
    this.gameLayer = new Container();
    this.app.stage.addChild(this.gameLayer);
    this.app.stage.eventMode = 'static';
    this.app.stage.hitArea = this.app.screen;

    this.app.stage.addEventListener('pointerup', e => {});

    this.app.stage.addEventListener('globalpointermove', e => {});

    this.app.view.setAttribute('tabindex', 1);
    this.app.view.id = 'game-canvas';

    this.gameWorld = new GameWorld(this, this.app.stage);

    this.eventText = new Text('', {
      fontSize: 48,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });

    this.eventText.position.set(300, 200);
    this.app.stage.addChild(this.eventText);

    this.modes = [this.gameWorld, this.folderBuilder, this.roguePage];

    this.gameKeys = new GameKeys();

    this.gameKeys.addKey('moveUp', ['KeyW']);
    this.gameKeys.addKey('moveDown', ['KeyS']);
    this.gameKeys.addKey('moveLeft', ['KeyA']);
    this.gameKeys.addKey('moveRight', ['KeyD']);
    this.gameKeys.addKey('useChip', ['KeyJ']);
    this.gameKeys.addKey('buster', ['KeyK']);
    this.gameKeys.addKey('custom', ['KeyP']);
    this.gameKeys.addKey('start', ['KeyO']);

    await this.initGame();
    switch (mode) {
      case 'rogue':
        this.rogueMode.startMode(this.roguePage);
        this.showRogue();
        break;
      case 'online':
        this.connectToServer({ serverHost, name });
        break;
      case 'offline':

      case 'virus':
        this.gameWorld.startLocalGame({
          matchType: 'virus',
          encounterId: enemyId,
          randomizeChips: true,
          naviData: {
            moveSpeed: 20,
            chargeType: 'laser',
            chargeDamage: 4,
            chargeSpeed: 5,
            buffs: [
              {
                type: 'undershirt',
              },
              /*{
                type: 'float',
              },*/
              {
                type: 'regen',
                amount: 1,
              },
            ],
          },
        });
        this.state = 'battle';
        break;
      case 'boss':
        this.gameWorld.startLocalGame({
          matchType: 'boss',
          bossId: enemyId,
          randomizeChips: true,
          naviData: {
            chargeType: 'zapRing',
            chargeDamage: 4,
            moveSpeed: 50,
            buffs: [
              {
                type: 'undershirt',
              },
              {
                type: 'regen',
                amount: 1,
              },
            ],
          },
        });
        this.state = 'battle';
        break;
    }

    if (config.autoConnect) {
    }
  }

  connectToServer({ serverHost, name }) {
    console.log('serverbobo', serverHost);
    this.client.connect(serverHost || config.serverHost, name);
  }

  async initGame() {
    this.eventText.text = 'LOADING';
    await preloadGame();

    await loadStats();

    this.eventText.visible = false;

    this.playerManager.init();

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
      if (Math.random() < 0.1 && config.logTick)
        console.log('delta', lastDelta, driftOffset);
      lastDelta = delta;
      lastInterval = hrtimeMs();
      this.gameKeys.update();

      switch (this.state) {
        case 'folder':
          this.folderBuilder.logicStep();
          break;
        case 'rogue':
          this.roguePage.logicStep();
          break;
        case 'battle':
          if (this.connectionMode === 'online') {
            if (
              this.gameWorld.tickCount % 150 ===
              this.playerManager.selfPlayer.playerId % 150
            ) {
              this.client.sendPing();
            }
          } else {
            if (delta > 600) this.gameWorld.pause();
          }
          this.gameWorld.logicStep();

          break;
      }

      this.toastManager.logicStep();

      const endTime = hrtimeMs();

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

      localTick++;

      /*let serverOff = Math.max(
        0,
        this.lastServerTick - this.gameWorld.tickCount,
      );*/
      setTimeout(
        tick,
        LOCAL_TICK_TIME - driftOffset - (endTime - lastInterval), // - serverOff,
        //LOCAL_TICK_TIME,
      );
    };

    /*setInterval(() => {
      this.gameWorld.logicStep()
      localTick++;

    }, LOCAL_TICK_TIME)
*/
    setTimeout(tick, LOCAL_TICK_TIME);

    if (config.logTick) {
      setInterval(() => {
        console.log('ticks in last 5 secs', localTick);
        localTick = 0;
      }, 5000);
    }
  }

  folderSelect(folder, extras) {
    this.hideAllModes();

    this.folderBuilder.showFolder(folder, extras);
    this.state = 'folder';
  }

  folderDone() {
    switch (this.mode) {
      case 'rogue':
        this.showRogue();
        break;
    }
  }

  showRogue() {
    this.hideAllModes();
    this.roguePage.showRogueMode(this.rogueMode);

    this.state = 'rogue';
  }

  startOfflineBattle({ matchType, encounterId, bossId, naviData, chips }) {
    this.folderBuilder.hide();
    this.roguePage.hide();

    this.gameWorld.startLocalGame({
      matchType,
      encounterId,
      bossId,
      naviData,
      chips,
    });
    this.state = 'battle';
  }

  startBattle(props) {
    this.state = 'battle';
    this.gameWorld.startNetBattle({
      ...props,
      selfTeam: this.playerManager.selfPlayer.team,
    });
  }

  battleEnd(winnerId) {
    if (winnerId === this.playerManager.selfPlayer.playerId) {
      this.chatManager.addSystemMessage('You win');
      window.gameEvent?.({
        type: 'win',
      });
    } else {
      this.chatManager.addSystemMessage('You lose');
      window.gameEvent?.({
        type: 'lose',
      });
    }
    this.state = 'end';
  }

  disconnected() {
    this.chatManager.addSystemMessage('Disconnected');

    window.gameEvent?.({
      type: 'disconnect',
    });
  }

  bnEvent = event => {
    switch (event.type) {
      case 'win':
        switch (this.mode) {
          case 'rogue':
            this.showRogue();
            this.rogueMode.battleWon(event.naviData);
            break;
          default:
            this.chatManager.addSystemMessage('Your Winner!');
            window.gameEvent?.({
              type: 'win',
            });
            break;
        }
        break;
      case 'startDim':
        this.gameWorld.dim();
        break;
      case 'dimOver':
        this.gameWorld.unDim();
        break;
    }
  };

  hideAllModes() {
    for (const mode of this.modes) {
      mode.hide();
    }
  }
}
