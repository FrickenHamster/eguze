import Navi from './Navi.js';

export default class NaviManager {
  constructor(bnEngine, config) {
    this.bnEngine = bnEngine;
    this.config = config;

    this.naviMap = {};
    this.naviPool = [];
    for (let i = 0; i < 10; i++) {
      const navi = new Navi(this, i, bnEngine.grid);
      this.naviMap[i] = navi;
      this.naviPool.push(navi);
    }

    this.activeNavis = [];
  }

  spawnNavi(props) {
    const {
      naviId,
      gridX,
      gridY,
      team,
      ownerId,
      entityId,
      naviData,
      chips,
      randomizeChips,
      online,
    } = props;

    let navi;
    if (naviId) {
      navi = this.naviMap[naviId];
    } else {
      navi = this.naviPool.pop();
    }
    if (navi.active) {
      console.log('activating active navi');
    }

    console.log('passed in entity id', entityId);

    if (entityId === undefined) {
      const entityId = this.bnEngine.entityManager.getFreeId();
      props.entityId = entityId;
    }

    navi.activate(props);

    navi.spawn(props);

    this.bnEngine.entityManager.setEntity(entityId, navi);

    this.activeNavis.push(navi);

    return navi;
  }

  logicStep(props) {
    for (const navi of this.activeNavis) {
      navi.logicStep(props);
    }
  }

  naviDied(navi) {
    const ind = this.activeNavis.indexOf(navi);
    if (ind === -1) {
      console.log('removing nonactive navi');
      return;
    }

    this.activeNavis.splice(ind, 1);

    if (this.activeNavis.length === 1) {
      this.bnEngine.eventHandler?.({
        type: 'battleEnd',
        winnerId: this.activeNavis[0].ownerId,
      });
    }
  }

  reset() {
    for (const navi of this.activeNavis) {
      navi.reset();
    }
    this.activeNavis = [];
    this.naviPool = Object.values(this.naviMap);
  }
}
