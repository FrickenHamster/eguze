export default class EntityManager {
  constructor(bnEngine, config) {
    this.bnEngine = bnEngine;
    this.config = config;
    this.reset();
  }

  getFreeId() {
    return this.idPool[0];
  }

  activate({ entity }) {
    const id = this.idPool.pop();
    this.entityMap[id] = entity;

    return id;
  }

  setEntity(entityId, entity) {
    this.entityMap[entityId] = entity;
    this.idPool = this.idPool.filter(id => id !== entityId);
  }

  reset() {
    this.entityMap = {};
    this.idPool = [];
    for (let i = 0; i < 80; i++) {
      this.idPool.push(i);
    }
  }
}
