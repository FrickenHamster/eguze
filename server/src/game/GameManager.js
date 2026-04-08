import PlayerManager from '../server/PlayerManager';
import { getConfig } from '#config';
import BNEngine from 'eguze-engine';
import { TILE_HEIGHT, TILE_WIDTH } from '#config/mapConstants';
import { LOCAL_TICK_TIME } from '#config/gameConstants';
import { postGameResult } from '../api/gameApi';

const config = getConfig();
export default class {
  constructor(main, id) {
    this.main = main;
    this.id = id;

    this.bnEngine = new BNEngine(
      {
        TILE_WIDTH,
        TILE_HEIGHT,
      },
      this.bnEvent,
    );

    this.bnEngine.setActualAction(true);

    this.playerManager = new PlayerManager(this);

    this.state = 'free';
  }

  initGame({ matchId, players, matchType }) {
    this.matchId = matchId;
    this.state = 'init-game';
    players[0].team = 0;
    players[1].team = 1;
    this.playerManager.initGame(players);
    this.matchType = matchType;

    this.log(
      `starting match type: ${matchType}, players: ${players
        .map(p => p.kumaId)
        .join(', ')}`,
    );

    if (config.connectTime) {
      setTimeout(() => {
        if (this.state !== 'init-game') return;
        if (this.playerManager.activePlayers.length === 0) {
          this.log('dropping game: no one connected');
          /*          postGameDropped({
            gameId: matchId,
            reason: 'no one connected',
          });*/
        } else if (this.playerManager.activePlayers.length === 1) {
          const winnerId = this.playerManager.activePlayers[0].kumaId;
          /*          this.log(`${winnerId} win by default`);
          postGameResult({
            gameId: matchId,
            winnerId,
          });*/
        }
      }, config.connectTime);
    }
  }

  reset() {
    this.bnEngine.reset();

    this.playerManager.reset();
    this.state = 'none';
    this.log('reset');
    if (config.resetOnPlayerLeave) {
      this.main.initGame({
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

  bothPlayersJoined() {
    if (this.playerManager.activePlayers.length < 2) {
      return;
    }

    this.tickCount = 0;

    this.state = 'starting';
    const { naviDatas } = this.bnEngine.startBattle(
      this.playerManager.activePlayers,
      true,
    );

    this.playerManager.sendBattleStart({
      naviDatas,
    });

    this.state = 'battle';

    if (config.startCustom) {
      this.startCustom(true);
    }
  }

  tick() {
    if (this.state === 'battle') {
      this.bnEngine.logicStep({ tickCount: this.tickCount });
      this.tickCount++;
    }
  }

  async endGame(winnerId) {
    this.playerManager.sendBattleEnd(winnerId);

    //send result to webhook
    if (config.sendResults) {
      try {
        const kumaId = this.playerManager.playerMap[winnerId].kumaId;
        const res = await postGameResult({
          gameId: this.matchId,
          winnerId: kumaId,
        });
        this.log(`Sending Results match ${this.matchId}, winner: ${kumaId}`);
        if (res.status !== 'success') {
          console.error('error sending match result', res.error);
        }
      } catch (e) {
        console.error('error sending match result', e);
      }
    }

    setTimeout(() => {
      this.main.gameEnded(
        this,
        this.playerManager.gamePlayers.map(p => p.kumaId),
      );

      this.reset();
      this.log('resetting');
    }, 3000);
  }

  moveNavi(naviId, gridX, gridY) {
    const navi = this.bnEngine.naviManager.naviMap[naviId];
    navi.moveTo(gridX, gridY);
  }

  orderBuster(naviId) {
    const navi = this.bnEngine.naviManager.naviMap[naviId];
    navi.fireBuster();
  }

  orderCharge(naviId) {
    const navi = this.bnEngine.naviManager.naviMap[naviId];
    navi.startCharging();
  }

  orderChip(playerId) {
    const navi = this.bnEngine.naviManager.activeNavis.find(
      n => n.ownerId === playerId,
    );
    if (!navi) {
      this.log('player gave chip order to no navi');
    }
    navi.useChip();
  }

  startCustom(force) {
    if (!force && config.checkCustom && !this.bnEngine.canCustom()) {
      return;
    }

    this.customDone = {};

    for (const player of this.playerManager.gamePlayers) {
      const navi = this.bnEngine.naviManager.activeNavis.find(
        n => n.ownerId === player.id,
      );
      let chips;
      if (navi) {
        navi.chipFolder.fillHand();
        chips = navi.chipFolder.hand;
        player.sendOpenCustom(chips);
        this.customDone[player.id] = false;
      } else {
        this.customDone[player.id] = true;
      }
    }

    this.bnEngine.resetCustom();

    this.state = 'custom';
  }

  chooseCustom(playerId, chipIds) {
    if (this.customDone[playerId]) {
      return;
    }
    const navi = this.bnEngine.naviManager.activeNavis.find(
      n => n.ownerId === playerId,
    );
    if (!navi || !navi?.chipFolder.chooseNaviChips(chipIds)) {
      return;
    }
    this.customDone[playerId] = true;

    let done = true;
    for (const player of this.playerManager.gamePlayers) {
      if (!this.customDone[player.id]) {
        done = false;
        break;
      }
    }

    if (done || config.quickCustom) {
      for (const player of this.playerManager.gamePlayers) {
        const navi = this.bnEngine.naviManager.activeNavis.find(
          n => n.ownerId === player.id,
        );
        let chips = [];
        if (navi) {
          chips = navi.chipFolder.naviChips;
        }
        player.sendCustomDone(chips);
      }
      this.state = 'battle';
    }
  }

  bnEvent = event => {
    switch (event.type) {
      case 'naviMoveTo': {
        const { naviId, gridX, gridY } = event;
        this.playerManager.sendStartMoveTo({ naviId, gridX, gridY });
        break;
      }
      case 'shootBuster': {
        this.playerManager.sendShootBuster(event);
        break;
      }
      case 'startCharge': {
        this.playerManager.sendStartCharge(event);
        break;
      }
      case 'chargeComplete': {
        this.playerManager.sendChargeComplete(event);
        break;
      }
      case 'shootChargeShot': {
        this.playerManager.sendShootCharge(event);
        break;
      }
      case 'useChip': {
        this.playerManager.sendUseChip(event);
        break;
      }
      case 'spawnBullet': {
        this.playerManager.sendSpawnBullet(event);
        break;
      }
      case 'deactivateBullet': {
        this.playerManager.sendDeactivateBullet(event);
        break;
      }
      case 'triggerBullet': {
        this.playerManager.sendTriggerBullet(event);
        break;
      }
      case 'spawnWidget': {
        this.playerManager.sendSpawnWidget(event);
        break;
      }
      case 'triggerWidget': {
        this.playerManager.sendTriggerWidget(event);
        break;
      }
      case 'entityTakeDamage': {
        this.playerManager.sendTakeDamage(event);
        break;
      }
      case 'entityStun': {
        this.playerManager.sendEntityStun(event);
        break;
      }
      case 'entityHeal': {
        this.playerManager.sendEntityHeal(event);
        break;
      }
      case 'entityDie': {
        this.playerManager.sendEntityDie(event);
        break;
      }
      case 'changeTilesType': {
        this.playerManager.sendChangeTilesType(event);
        break;
      }
      case 'changeTilesTeam': {
        this.playerManager.sendChangeTileTeam(event);
        break;
      }
      case 'startDim': {
        this.playerManager.sendStartDim();
        break;
      }
      case 'dimOver': {
        this.playerManager.sendDimOver();
        break;
      }
      case 'battleEnd': {
        this.endGame(event.winnerId);
        break;
      }
    }
  };

  log(msg) {
    console.log('GameManager:', msg);
  }
}
