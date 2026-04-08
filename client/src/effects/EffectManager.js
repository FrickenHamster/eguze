import BulletImpactsEffect from './BulletImpactsEffect.js';

export default class EffectManager {
  constructor(gameWorld) {
    this.gameWorld = gameWorld;
    this.activeEffects = [];
  }

  spawnBulletImpactEffect(props) {
    const effect = new BulletImpactsEffect(this, this.gameWorld.gridActor);
    effect.play(props);
  }
}
