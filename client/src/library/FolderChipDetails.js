import { Assets, Container, Graphics, Sprite, Text } from 'pixi.js';
import { getChipBase } from 'eguze-engine/chips/ChipBase.js';
import { COLORS } from '../theme/colors.js';

export default class FolderChipDetails {
  constructor(layer, { x, y }) {
    this.layer = layer;

    this.container = new Container();
    this.container.position.set(x, y);

    layer.addChild(this.container);

    this.background = new Graphics();

    this.background.beginFill(COLORS.PANEL_BACKGROUND);
    this.background.drawRect(0, 0, 240, 500);
    this.background.endFill();

    this.container.addChild(this.background);

    this.nameText = new Text('', {
      fontSize: 24,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });

    this.nameText.position.set(20, 20);
    this.container.addChild(this.nameText);

    this.iconSprite = new Sprite();
    this.iconSprite.anchor.set(0.5, 0.5);
    this.iconSprite.position.set(120, 125);
    this.container.addChild(this.iconSprite);

    this.descriptionText = new Text('', {
      fontSize: 18,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
      wordWrap: true,
      wordWrapWidth: 220,
    });

    this.descriptionText.position.set(20, 200);
    this.container.addChild(this.descriptionText);

    this.statsText = new Text('', {
      fontSize: 18,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.statsText.position.set(20, 280);
    this.container.addChild(this.statsText);
  }

  showChip(chip) {
    this.chip = chip;
    const chipBase = getChipBase(chip.chipBaseId);
    this.nameText.text = chipBase.name;
    this.descriptionText.text = chipBase.toolTipText;
    this.iconSprite.texture = Assets.get(chipBase.detailSpriteKey);

    this.statsText.text = '___________\n';
    if (chipBase.element) {
      this.statsText.text += `Element: ${chipBase.element}\n`;
    }
    if (chipBase.damage) {
      this.statsText.text += `Damage: ${chipBase.damage}\n`;
    }
    if (chipBase.heal) {
      this.statsText.text += `Heal: ${chipBase.heal}\n`;
    }
    if (chipBase.health) {
      this.statsText.text += `Health: ${chipBase.health}\n`;
    }
  }
}
