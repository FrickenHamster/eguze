import { Container, Graphics, Text } from 'pixi.js';
import { COLORS } from '../theme/colors.js';

export default class BoboButton {
  constructor(layer) {
    this.container = new Container();
    layer.addChild(this.container);

    this.highlightGraphics = new Graphics();
    this.highlightGraphics.beginFill(0x00ff00);
    this.highlightGraphics.drawRect(-5, -5, 160, 50);
    this.highlightGraphics.endFill();
    this.highlightGraphics.visible = false;
    this.container.addChild(this.highlightGraphics);

    this.background = new Graphics();
    this.background.lineStyle(1, 0);
    this.background.beginFill(COLORS.BUTTON);
    this.background.drawRect(0, 0, 150, 40);
    this.background.endFill();
    this.container.addChild(this.background);

    this.labelText = new Text('', {
      align: 'center',
      fill: 'white',
      stroke: 'black',
      strokeThickness: 2,
    });
    this.labelText.anchor.set(0.5, 0.5);
    this.labelText.position.set(75, 20);
    this.container.addChild(this.labelText);

    this.container.interactive = true;
    this.container.on('pointerup', () => {
      this.onClick?.();
    });

    this.container.visible = false;
  }

  show({ x, y, label, onClick }) {
    this.container.position.set(x, y);
    this.onClick = onClick;

    this.labelText.text = label;
    this.container.visible = true;
  }

  highlight() {
    this.highlightGraphics.visible = true;
  }

  unHighlight() {
    this.highlightGraphics.visible = false;
  }
}
