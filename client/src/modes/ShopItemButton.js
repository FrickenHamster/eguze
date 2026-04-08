import { Assets, Container, Graphics, Sprite, Text } from 'pixi.js';
import { COLORS } from '../theme/colors.js';
import { getShopItemBase } from './ShopItemBase.js';
import { getChipBase } from 'eguze-engine/chips/ChipBase.js';
import { getEquipBase } from '../equips/EquipBase.js';

export default class ShopItemButton {
  constructor(layer, { x, y }) {
    this.container = new Container();
    this.container.position.set(x, y);

    layer.addChild(this.container);

    this.highlightGraphics = new Graphics();
    this.highlightGraphics.beginFill(0x00ff00);
    this.highlightGraphics.drawRect(-5, -5, 210, 210);
    this.highlightGraphics.endFill();
    this.highlightGraphics.visible = false;
    this.container.addChild(this.highlightGraphics);

    this.background = new Graphics();
    this.background.lineStyle(1, 0x000);
    this.background.beginFill(COLORS.BUTTON);
    this.background.drawRect(0, 0, 200, 200);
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

    this.iconSprite = new Sprite();
    this.iconSprite.anchor.set(0.5, 0.5);
    this.iconSprite.position.set(100, 90);
    this.container.addChild(this.iconSprite);

    this.priceText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.priceText.position.set(5, 120);
    this.container.addChild(this.priceText);

    this.descriptionText = new Text('', {
      fontSize: 18,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
      wordWrap: true,
      wordWrapWidth: 180,
    });
    this.descriptionText.position.set(5, 145);
    this.container.addChild(this.descriptionText);

    this.container.interactive = true;
    this.container.on('pointerup', () => this.onClick?.());
  }

  showShopItem(shopItem, onClick) {
    const shopItemBase = getShopItemBase(shopItem.shopItemBaseId);

    this.iconSprite.texture = Assets.get(shopItemBase.spriteKey);
    this.priceText.text = `$ ${shopItem.price || shopItemBase.price}`;

    switch (shopItemBase.type) {
      case 'chip':
        const chipBase = getChipBase(shopItem.chipBaseId);
        if (shopItem.showName) {
          this.nameText.text = `Battle Chip\n${chipBase.name} [${shopItem.code}]`;
        } else {
          this.nameText.text = 'Mystery Chip';
        }
        this.priceText.text = `$ ${shopItem.price || shopItemBase.price}`;

        break;

      case 'chipPack': {
        const { chipPack } = shopItem;
        this.nameText.text = `${chipPack.name} [${chipPack.chips.length}]`;

        break;
      }
      case 'equip':
        const equipBase = getEquipBase(shopItem.equipBaseId);
        if (shopItem.showName || true) {
          this.nameText.text = `Equipment\n${equipBase.name}`;
        } else {
          this.nameText.text = 'Mystery Chip';
        }
        this.priceText.text = `$ ${shopItem.price || shopItemBase.price}`;
        break;
      default:
        this.nameText.text = shopItemBase.name;
        this.priceText.text = `$ ${shopItem.price || shopItemBase.price}`;
        this.descriptionText.text = shopItemBase.description;
        break;
    }
    this.onClick = onClick;
  }

  showSoldOut() {
    this.onClick = null;
    this.nameText.text = 'Sold out';
    this.priceText.text = '';
    this.descriptionText.text = '';
  }

  highlight() {
    this.highlightGraphics.visible = true;
  }

  unHighlight() {
    this.highlightGraphics.visible = false;
  }
}
