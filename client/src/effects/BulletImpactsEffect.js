import { AnimatedSprite, Assets, Container } from 'pixi.js';
import { TILE_HEIGHT, TILE_WIDTH } from '#config/gridConstants';

export default class BulletImpactsEffect {
  constructor(manager, gridActor) {
    this.manager = manager;
    this.gridActor = gridActor;
    this.container = new Container();
  }

  play({ gridX, gridY, amount = 1, aniKey = 'bullet-impact-2' }) {
    const ani = Assets.get(aniKey);

    this.impactAnis = [];
    for (let i = 0; i < amount; i++) {
      const spr = new AnimatedSprite(Object.values(ani.textures));
      spr.anchor.set(0.5, 0.5);
      this.impactAnis.push(spr);
      this.container.addChild(spr);
      spr.position.x = -20 + 40 * Math.random();
      spr.position.y = -60 + 40 * Math.random();
      spr.animationSpeed = 0.75;
      spr.loop = false;
      spr.onComplete = () => {
        spr.destroy();
      };
      spr.play();
    }

    this.gridActor.updateActorTopContainer(this.container, gridY);

    const x = this.manager.gameWorld.selfTeam === 0 ? gridX : 5 - gridX;

    this.container.position.set(
      x * TILE_WIDTH + TILE_WIDTH / 2,
      gridY * TILE_HEIGHT + TILE_HEIGHT / 2,
    );
  }
}
