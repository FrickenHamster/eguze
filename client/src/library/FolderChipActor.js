import { Container, Graphics, Text } from 'pixi.js';
import { getChipBase } from 'eguze-engine/chips/ChipBase.js';
import { COLORS } from '../theme/colors.js';

export default class FolderChipActor {
  constructor(layer, i, showAmount, x, y) {
    this.layer = layer;
    this.showAmount = showAmount;
    this.container = new Container();
    this.layer.addChild(this.container);

    this.highlightGraphics = new Graphics();
    this.highlightGraphics.beginFill(0xffff00, 0.6);
    this.highlightGraphics.drawRect(-5, -5, 170, 60);
    this.highlightGraphics.endFill();
    this.container.addChild(this.highlightGraphics);

    this.background = new Graphics();
    this.background.beginFill(COLORS.BUTTON);
    this.background.drawRect(0, 0, 160, 50);
    this.background.endFill();

    this.container.addChild(this.background);

    this.chipNameText = new Text('', {
      fontSize: 16,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.chipNameText.position.set(5, 5);

    this.container.addChild(this.chipNameText);

    this.amountText = new Text('', {
      fontSize: 16,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.amountText.position.set(8, 25);
    this.container.addChild(this.amountText);
    this.container.position.set(x, y);

    // this.container.position.set(20, 60 * i);
  }

  showChip(chip) {
    this.chip = chip;
    const chipBase = getChipBase(chip.chipBaseId);
    this.chipNameText.text = `${chipBase.shortname} [${chip.code}]`;
    if (this.showAmount) {
      this.amountText.text = `x ${chip.amount}`;
    }

    this.highlightGraphics.visible = false;
    this.container.visible = true;
  }

  hide() {
    this.container.visible = false;
  }

  highlight() {
    this.highlightGraphics.visible = true;
  }

  unHighlight() {
    this.highlightGraphics.visible = false;
  }
}
