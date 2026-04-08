import { Assets, Container, Graphics, Sprite } from 'pixi.js';

export default class Background {
  constructor(layer) {
    this.container = new Container();
    layer.addChild(this.container);

    this.backgroundColor = new Graphics();
    this.backgroundColor.beginFill(0).drawRect(0, 0, 800, 600).endFill();

    this.container.addChild(this.backgroundColor);

    this.spritesLayer = new Container();
    this.sprites = [];
    for (let i = -200; i < 1200; i += 200) {
      for (let j = -200; j < 1000; j += 200) {
        const sprite = new BackgroundSprite(this.container, i, j);
        this.sprites.push(sprite);
      }
    }

    this.container.addChild(this.spritesLayer);
  }

  init() {
    for (const sprite of this.sprites) {
      sprite.init();
    }

    this.moveDir = Math.random() * Math.PI * 2;
    this.tarDir = Math.random() * Math.PI * 2;
    this.moveSpeed = 2;
    this.targetMoveSpeed = Math.random() * 4;
    this.tarTimer = 90;
    this.moveXSpeed = Math.cos(this.moveDir) * this.moveSpeed;
    this.moveYSpeed = Math.sin(this.moveDir) * this.moveSpeed;
  }

  logicStep() {
    if (this.moveSpeed < this.targetMoveSpeed) {
      this.moveSpeed += 0.2;
    } else {
      this.moveSpeed -= 0.2;
    }

    if (this.moveXSpeed > this.tarXSpeed) {
      this.moveXSpeed -= 0.04;
    } else {
      this.moveXSpeed += 0.04;
    }

    if (this.moveYSpeed > this.tarYSpeed) {
      this.moveYSpeed -= 0.04;
    } else {
      this.moveYSpeed += 0.04;
    }

    if (this.tarTimer <= 0) {
      this.targetMoveSpeed = Math.random() * 6;
      this.tarDir = Math.random() * Math.PI * 2;

      this.tarXSpeed = Math.cos(this.tarDir) * this.targetMoveSpeed;
      this.tarYSpeed = Math.sin(this.tarDir) * this.targetMoveSpeed;

      this.tarTimer = 300;
    } else {
      this.tarTimer--;
    }

    for (const sprite of this.sprites) {
      sprite.logicStep(this.moveXSpeed, this.moveYSpeed);
    }
  }
}

class BackgroundSprite {
  constructor(layer, x, y) {
    this.sprite = new Sprite();
    layer.addChild(this.sprite);
    this.sprite.anchor.set(0.5, 0.5);
    this.sprite.position.set(x, y);
    this.rotationSpeed = -0.1 + Math.random() * 0.2;
    this.targetRotationSpeed = -0.1 + Math.random() * 0.2;
    this.rotationTimer = 90;
  }

  init() {
    const ss = Assets.get('pepe');
    this.sprite.texture = ss;
  }

  reset() {}

  logicStep(moveXSpeed, moveYSpeed) {
    this.sprite.position.x += moveXSpeed;
    this.sprite.position.y += moveYSpeed;
    if (this.sprite.position.x > 1000) {
      this.sprite.position.x -= 1400;
    }
    if (this.sprite.position.x < -200) {
      this.sprite.position.x += 1400;
    }
    if (this.sprite.position.y > 800) {
      this.sprite.position.y -= 1200;
    }
    if (this.sprite.position.y < -200) {
      this.sprite.position.y += 1200;
    }

    this.sprite.rotation += this.rotationSpeed;
    if (this.rotationSpeed > this.targetRotationSpeed) {
      this.rotationSpeed -= 0.005;
    } else {
      this.rotationSpeed += 0.005;
    }
    this.rotationTimer--;
    if (this.rotationTimer <= 0) {
      this.targetRotationSpeed = -0.1 + Math.random() * 0.2;
      this.rotationTimer = 90;
    }
  }
}
