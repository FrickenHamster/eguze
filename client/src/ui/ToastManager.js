import { Container, Graphics, Text } from 'pixi.js';

export class ToastManager {
  constructor(layer) {
    this.container = new Container();
    layer.addChild(this.container);

    this.activeToasts = [];
  }

  showToast(text) {
    const toast = new Toast(this.container);
    toast.show(text);
    this.activeToasts.push(toast);
    this.reorderToasts();
  }

  reorderToasts() {
    for (let i = 0; i < this.activeToasts.length; i++) {
      const toast = this.activeToasts[i];
      toast.container.y = 20 + 42 * i;
    }
  }

  logicStep() {
    let reorder = false;
    for (let i = 0; i < this.activeToasts.length; i++) {
      const toast = this.activeToasts[i];
      if (!toast.tick()) {
        this.activeToasts.splice(i, 1);
        i--;
        reorder = true;
      }
    }
    if (reorder) {
      this.reorderToasts();
    }
  }
}

class Toast {
  constructor(layer) {
    this.container = new Container();
    layer.addChild(this.container);

    this.background = new Graphics();
    this.background.beginFill(0x000, 0.6);
    this.background.drawRect(0, 0, 240, 38);
    this.container.addChild(this.background);

    this.titleText = new Text('', {
      fontSize: 16,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.titleText.position.x = 5;
    this.titleText.position.y = 5;
    this.container.addChild(this.titleText);

    this.container.visible = false;

    this.container.position.x = 550;
  }

  show(text) {
    this.titleText.text = text;
    this.container.visible = true;
    this.timer = 60;
  }

  tick() {
    this.timer--;
    if (this.timer === 0) {
      this.hide();
      return false;
    }
    return true;
  }

  hide() {
    this.container.visible = false;
  }
}
