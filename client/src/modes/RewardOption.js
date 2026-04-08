import { Container, Graphics, Text } from 'pixi.js';
import { COLORS } from '../theme/colors.js';
import { getChipBase } from 'eguze-engine/chips/ChipBase.js';
import { getEquipBase } from '../equips/EquipBase.js';

export default class RewardOption {
  constructor(layer, x, y) {
    this.layer = layer;
    this.container = new Container();
    layer.addChild(this.container);

    this.highlightGraphics = new Graphics();
    this.highlightGraphics.beginFill(0x00ff00);
    this.highlightGraphics.drawRect(-5, -5, 210, 310);
    this.highlightGraphics.endFill();
    this.highlightGraphics.visible = false;
    this.container.addChild(this.highlightGraphics);

    this.background = new Graphics();
    this.background.beginFill(COLORS.PANEL_BACKGROUND);
    this.background.lineStyle(1, 0x000);
    this.background.drawRect(0, 0, 200, 300);
    this.background.endFill();
    this.container.addChild(this.background);

    this.nameText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
      align: 'center',
    });
    this.nameText.anchor.set(0.5, 0);
    this.nameText.position.set(100, 5);
    this.container.addChild(this.nameText);

    this.container.position.set(x, y);

    this.detailsText = new Text('', {
      fontSize: 16,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
      wordWrap: true,
      wordWrapWidth: 180,
    });
    this.detailsText.position.set(10, 200);
    this.container.addChild(this.detailsText);

    this.container.interactive = true;
    this.container.on('pointerup', () => {
      this.onClick?.();
    });
  }

  showOption(option, onClick) {
    switch (option.type) {
      case 'chip':
        const chipBase = getChipBase(option.chipBaseId);
        this.nameText.text = `Battle Chip\n${chipBase.name} ${option.code}`;

        this.detailsText.text = `${chipBase.toolTipText}\n`;
        if (chipBase.element) {
          this.detailsText.text += `Element: ${chipBase.element}\n`;
        }
        if (chipBase.damage) {
          this.detailsText.text += `Damage: ${chipBase.damage}\n`;
        }
        if (chipBase.heal) {
          this.detailsText.text += `Heal: ${chipBase.heal}\n`;
        }
        if (chipBase.health) {
          this.detailsText.text += `Health: ${chipBase.health}\n`;
        }

        break;

      case 'stat':
        this.nameText.text = `Buff: ${option.stat}`;

        this.detailsText.text = `amount: ${option.amount}\n`;
        break;

      case 'equip': {
        const equipBase = getEquipBase(option.equipBaseId);
        this.nameText.text = equipBase.name;
        this.detailsText.text = equipBase.attach + '\n';
        for (const effect of equipBase.effects) {
          this.detailsText.text += `${effectDescription(effect)}\n`;
        }

        break;
      }
    }
    this.onClick = onClick;
  }

  highlight() {
    this.highlightGraphics.visible = true;
  }

  unHighlight() {
    this.highlightGraphics.visible = false;
  }
}

const effectDescription = effect => {
  switch (effect.type) {
    case 'maxHealth':
      return `Health + ${effect.amount}`;
    case 'busterPower':
      return `Attack Power + ${effect.amount}`;
    case 'chargeType':
      return `Charge Shot Type: ${effect.chargeType}`;
    case 'chargeBaseTime':
      return `Base Charge Time: ${effect.amount}`;
    case 'buff':
      switch (effect.buffType) {
        case 'float':
          return 'Float';
        case 'undershirt':
          return 'Lifeline';
        case 'stunBlock':
          return 'Stun Block';
        case 'regen':
          return `Regen: ${effect.amount}`;
        case 'crit':
          return `Crit ${effect.amount}% NOT IMPLEMENTED`;
      }
  }
  return '';
};
