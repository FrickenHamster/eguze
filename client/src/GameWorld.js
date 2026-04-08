import { Container, Graphics, Text } from 'pixi.js';

import GridActor from './grid/GridActor.js';
import NaviActorManager from './navis/NaviActorManager.js';
import BNEngine from 'eguze-engine';
import { TILE_HEIGHT, TILE_WIDTH } from '#config/gridConstants';
import VirusActorManager from './viruses/VirusActorManager.js';
import ChipActorsManager from './chips/ChipActorsManager.js';
import BulletActorManager from './bullets/BulletActorManager.js';
import BattleUi from './ui/BattleUi.js';
import { NAVI_STATES } from 'eguze-engine/navis/Navi.js';
import { getConfig } from '#config';
import WidgetActorManager from './widgets/WidgetActorManager.js';
import BossActor from './bosses/BossActor.js';
import { getRandomBossBase } from 'eguze-engine/bosses/BossBase.js';
import EffectManager from './effects/EffectManager.js';
import Background from './Background.js';

const config = getConfig();

export default class GameWorld {
  constructor(gameManager, layer) {
    this.gameManager = gameManager;
    this.layer = layer;

    console.log('huh', BNEngine);

    this.bnEngine = new BNEngine(
      {
        TILE_WIDTH,
        TILE_HEIGHT,
        ...config,
      },
      this.gameManager.bnEvent,
    );

    this.container = new Container();
    layer.addChild(this.container);

    this.backgroundLayer = new Container();
    this.container.addChild(this.backgroundLayer);

    this.gameLayer = new Container();
    this.container.addChild(this.gameLayer);

    this.gameLayer.position.set(100, 300);

    this.gridLayer = new Container();

    this.gameLayer.addChild(this.gridLayer);

    this.chipsLayer = new Container();
    this.container.addChild(this.chipsLayer);

    this.gridActor = new GridActor(this, this.gridLayer, this.bnEngine.grid);

    this.naviActorManager = new NaviActorManager(this);
    this.bulletActorManager = new BulletActorManager(this);
    this.virusActorManager = new VirusActorManager(this);
    this.widgetActorManager = new WidgetActorManager(this);

    this.effectManager = new EffectManager(this);

    this.chipsActorManager = new ChipActorsManager(this, this.chipsLayer);

    this.background = new Background(this.backgroundLayer);

    this.uiLayer = new Container();
    this.container.addChild(this.uiLayer);

    this.dimGraphics = new Graphics();
    this.dimGraphics.beginFill(0x000, 0.3);
    this.dimGraphics.drawRect(0, 0, 800, 600);
    this.dimGraphics.endFill();
    this.dimGraphics.visible = false;
    this.uiLayer.addChild(this.dimGraphics);

    this.battleUi = new BattleUi(this.uiLayer);

    this.state = 'none';

    this.pingText = new Text('ping', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.pingText.position.set(700, 10);
    this.uiLayer.addChild(this.pingText);

    this.enemyText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.enemyText.position.set(650, 50);
    this.uiLayer.addChild(this.enemyText);

    this.statusText = new Text('', {
      fontSize: 26,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.statusText.position.set(300, 80);
    this.uiLayer.addChild(this.statusText);
  }

  startLocalGame({
    matchType,
    bossId,
    encounterId,
    naviData,
    chips,
    randomizeChips,
  }) {
    this.reset();

    this.bnEngine.setActualAction(true);
    this.bnEngine.reset();
    this.selfTeam = 0;

    this.gridActor.spawn();

    this.selfNaviActor = this.spawnLocalNavi({
      gridX: 1,
      gridY: 1,
      team: 0,
      naviData,
      chips,
      randomizeChips,
    });

    switch (matchType) {
      case 'virus':
        this.bnEngine.loadEncounter(encounterId);
        this.enemyText.text = this.bnEngine.virusManager.activeViruses
          .map(v => v.virusBase.name)
          .join('\n');
        break;
      case 'boss':
        const bossBaseId =
          bossId === undefined ? getRandomBossBase().id : bossId;
        this.bnEngine.bossManager.spawnBoss({
          bossBaseId,
          gridX: 4,
          gridY: 1,
          team: 1,
        });
        this.enemyText.text = this.bnEngine.bossManager.boss.bossBase.name;
        break;
    }

    this.initGame();
  }

  startNetBattle({ naviDatas, selfTeam }) {
    this.selfTeam = selfTeam;

    this.bnEngine.setActualAction(false);

    const { navis } = this.bnEngine.syncGame({
      naviDatas,
    });

    this.gridActor.spawn();

    for (const navi of navis) {
      const actor = this.naviActorManager.spawnNavi({ navi });
      if (navi.ownerId === this.gameManager.playerManager.selfPlayer.playerId) {
        this.selfNaviActor = actor;
      }
    }
    this.initGame();
  }

  initGame() {
    this.container.visible = true;

    this.background.init();

    this.tickCount = 0;
    this.battleUi.showNavi(this.selfNaviActor.navi);
    this.bnEngine.initBattle();

    if (config.startCustom) {
      this.tryStartCustom(true);
    } else {
      this.state = 'battle';
    }
  }

  onlineMoveDir(dX, dY) {
    const navi = this.selfNaviActor.navi;
    if (this.selfTeam) dX = -dX;
    const tarX = navi.gridX + dX;
    const tarY = navi.gridY + dY;

    if (navi.state !== NAVI_STATES.IDLE || navi.stateTime > 2) return;
    if (!navi.grid.tileMovable(tarX, tarY, navi.team)) return;
    this.gameManager.client.sendMoveTo(navi.id, tarX, tarY);
  }

  spawnLocalNavi({ gridX, gridY, team, naviData, chips, randomizeChips }) {
    const navi = this.bnEngine.naviManager.spawnNavi({
      gridX,
      gridY,
      team,
      naviData,
      chips,
      randomizeChips,
    });
    const naviActor = this.naviActorManager.spawnNavi({ navi });
    return naviActor;
  }

  setNetNaviChips(chips) {
    this.selfNaviActor.navi.chipFolder.naviChips = chips;
    this.chipsActorManager.hide();
  }

  resumeBattle() {
    this.state = 'battle';
    this.statusText.text = '';
  }

  dim() {
    this.dimGraphics.visible = true;
    this.state = 'dim';
  }

  unDim() {
    this.dimGraphics.visible = false;
    this.state = 'battle';
  }

  handleCustomConfirm() {
    if (this.gameManager.connectionMode === 'online') {
      this.gameManager.client.sendChooseCustom(
        this.chipsActorManager.chosenChips.map(c => c.id),
      );
      this.state = 'custom-wait';
      this.statusText.text = 'Waiting for Custom';
      this.chipsActorManager.hide();
    } else {
      this.selfNaviActor.navi.chipFolder.chooseNaviChips(
        this.chipsActorManager.chosenChips.map(c => c.id),
      );
      this.chipsActorManager.hide();
      this.state = 'battle';
    }
  }

  logicStep() {
    while (this.bnEngine.spawnQueue.length > 0) {
      const spawnData = this.bnEngine.spawnQueue.pop();
      switch (spawnData.type) {
        case 'virus': {
          this.virusActorManager.spawnVirus({ virus: spawnData.virus });
          break;
        }
        case 'bullet': {
          this.bulletActorManager.spawnBullet({ bullet: spawnData.bullet });
          break;
        }
        case 'widget': {
          this.widgetActorManager.spawnWidget({ widget: spawnData.widget });
          break;
        }
        case 'boss': {
          this.bossActor = new BossActor(this, this.gridActor);
          this.bossActor.spawn({ boss: spawnData.boss });
          break;
        }
      }
    }

    if (this.gameManager.gameKeys.controls.moveLeft.isDown) {
      switch (this.state) {
        case 'battle':
          if (this.gameManager.connectionMode === 'online') {
            this.onlineMoveDir(-1, 0);
          } else this.selfNaviActor.navi.moveInDir(-1, 0);
          break;
      }
    }
    if (this.gameManager.gameKeys.controls.moveLeft.pressed) {
      switch (this.state) {
        case 'custom':
          this.chipsActorManager.left();
          break;
      }
    }
    if (this.gameManager.gameKeys.controls.moveRight.isDown) {
      switch (this.state) {
        case 'battle':
          if (this.gameManager.connectionMode === 'online') {
            this.onlineMoveDir(1, 0);
          } else this.selfNaviActor.navi.moveInDir(1, 0);
          break;
      }
    }
    if (this.gameManager.gameKeys.controls.moveRight.pressed) {
      switch (this.state) {
        case 'custom':
          this.chipsActorManager.right();
          break;
      }
    }
    if (this.gameManager.gameKeys.controls.moveDown.isDown) {
      if (this.gameManager.connectionMode === 'online') {
        this.onlineMoveDir(0, 1);
      } else this.selfNaviActor.navi.moveInDir(0, 1);
    }
    if (this.gameManager.gameKeys.controls.moveUp.isDown) {
      if (this.gameManager.connectionMode === 'online') {
        this.onlineMoveDir(0, -1);
      } else this.selfNaviActor.navi.moveInDir(0, -1);
    }

    if (this.gameManager.gameKeys.controls.useChip.pressed) {
      switch (this.state) {
        case 'battle':
          if (this.gameManager.connectionMode === 'online') {
            this.gameManager.client.sendOrderChip();
          } else this.selfNaviActor.navi.useChip();

          break;
        case 'custom':
          this.chipsActorManager.select();
          break;
      }
    }

    if (this.gameManager.gameKeys.controls.buster.pressed) {
      switch (this.state) {
        case 'battle':
          if (this.gameManager.connectionMode === 'online') {
            this.gameManager.client.sendOrderCharge(this.selfNaviActor.navi.id);
          } else {
            this.selfNaviActor.navi.startCharging();
          }
          break;
        case 'custom':
          break;
      }
    }
    if (this.gameManager.gameKeys.controls.buster.released) {
      switch (this.state) {
        case 'battle':
          if (this.gameManager.connectionMode === 'online') {
            this.gameManager.client.sendOrderBuster(this.selfNaviActor.navi.id);
          } else {
            this.selfNaviActor.navi.fireBuster();
          }
          break;
        case 'custom':
          this.chipsActorManager.deselect();
          break;
      }
    }
    if (this.gameManager.gameKeys.controls.custom.pressed) {
      if (this.state === 'custom') {
        this.chipsActorManager.selectConfirmButton();
      } else if (this.state === 'battle') {
        if (this.gameManager.connectionMode === 'online') {
          this.gameManager.client.sendOrderCustom();
        } else {
          this.tryStartCustom(false);
        }
      }
    }
    if (this.gameManager.gameKeys.controls.start.pressed) {
      if (this.state === 'pause') {
        this.unPause();
      } else {
        this.pause();
      }
    }

    switch (this.state) {
      case 'battle':
      case 'dim':
        this.selfNaviActor.navi.busterKeyHeld =
          this.gameManager.gameKeys.controls.buster.isDown;
        this.bnEngine.logicStep({ tickCount: this.tickCount });
        this.naviActorManager.logicStep();
        this.virusActorManager.logicStep();
        this.bulletActorManager.logicStep();
        this.widgetActorManager.logicStep();
        this.bossActor?.logicStep();
        this.gridActor.logicStep({ tickCount: this.tickCount });

        this.battleUi.setCustom(this.bnEngine.getCustomPercent());
        break;

      case 'custom':
        break;
    }

    this.battleUi.update();

    this.tickCount++;

    this.background.logicStep();
  }

  tryStartCustom(force) {
    this.chipsActorManager.showHand(this.selfNaviActor.navi.chipFolder);
    this.state = 'custom';
    this.bnEngine.resetCustom();
  }

  pause() {
    if (this.state === 'pause') return;
    this.unPauseState = this.state;
    this.state = 'pause';
    this.statusText.text = 'PAUSED';
    this.statusText.visible = true;
  }

  unPause() {
    this.state = this.unPauseState;
    this.statusText.visible = false;
  }

  hide() {
    this.container.visible = false;
  }

  reset() {
    this.virusActorManager.reset();
    this.bulletActorManager.reset();
    this.widgetActorManager.reset();
    this.naviActorManager.reset();
    this.gridActor.reset();
  }
}
