import { Container, Graphics, Text } from 'pixi.js';
import { getChipBase } from 'eguze-engine/chips/ChipBase.js';
import { COLORS } from '../theme/colors.js';

const CHIP_WIDTH = 64;
const CHIP_HEIGHT = 64;

export default class ChipActor {
  constructor(layer, x, y) {
    this.layer = layer;
    this.container = new Container();
    this.layer.addChild(this.container);

    this.container.position.set(x, y);

    this.emptyGraphics = new Graphics();
    this.emptyGraphics.lineStyle({
      width: 2,
      color: 0x03a2be,
    });
    this.emptyGraphics.drawRect(0, 0, CHIP_WIDTH, CHIP_HEIGHT);
    this.container.addChild(this.emptyGraphics);

    this.showContainer = new Container();
    this.container.addChild(this.showContainer);

    this.highlightGraphics = new Graphics();
    this.highlightGraphics.beginFill(0x00ff00);
    this.highlightGraphics.drawRect(-3, -3, CHIP_WIDTH + 6, CHIP_HEIGHT + 6);
    this.highlightGraphics.visible = false;
    this.showContainer.addChild(this.highlightGraphics);

    this.background = new Graphics();
    this.background.beginFill(COLORS.BOBO);
    this.background.drawRect(0, 0, CHIP_WIDTH, CHIP_HEIGHT);
    this.background.endFill();
    this.showContainer.addChild(this.background);

    this.nameText = new Text('', {
      fontSize: 12,
    });
    this.nameText.position.set(2, 10);
    this.showContainer.addChild(this.nameText);

    this.codeText = new Text('', {
      fontSize: 14,
    });
    this.codeText.position.set(32, 46);
    this.codeText.anchor.set(0.5, 0);
    this.showContainer.addChild(this.codeText);

    this.showContainer.visible = false;
  }

  show(chip) {
    this.chip = chip;
    this.chipBase = getChipBase(chip.chipBaseId);
    console.log('showing chip;', this.chipBase, chip.chipBaseId);
    this.nameText.text = this.chipBase.shortname;
    this.codeText.text = this.chip.code;
    this.showContainer.visible = true;
    this.emptyGraphics.visible = false;
  }

  highlight() {
    this.highlightGraphics.visible = true;
  }

  unHighlight() {
    this.highlightGraphics.visible = false;
  }

  choose() {
    this.container.alpha = 0.6;
  }

  unChoose() {
    this.container.alpha = 1;
  }

  hide() {
    this.emptyGraphics.visible = true;
    this.showContainer.visible = false;
  }
}
