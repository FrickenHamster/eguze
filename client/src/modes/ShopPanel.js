import { Container, Graphics, Text } from 'pixi.js';
import ShopItemButton from './ShopItemButton.js';
import BoboButton from './BoboButton.js';
import { COLORS } from '../theme/colors.js';

export default class ShopPanel {
  constructor(roguePage, layer, { x, y }) {
    this.roguePage = roguePage;
    this.container = new Container();
    this.container.position.set(x, y);

    layer.addChild(this.container);

    this.background = new Graphics();
    this.background.beginFill(COLORS.PANEL_BACKGROUND);
    this.background.lineStyle(1, 0);
    this.background.drawRect(0, 0, 720, 550);
    this.background.endFill();
    this.container.addChild(this.background);

    this.shopItemButtons = [];
    for (let i = 0; i < 6; i++) {
      const item = new ShopItemButton(this.container, {
        x: (i % 3) * 240 + 20,
        y: Math.floor(i / 3) * 230 + 50,
      });
      this.shopItemButtons[i] = item;
    }

    this.doneButton = new BoboButton(this.container);
    this.doneButton.show({
      x: 480,
      y: 500,
      label: 'Done',
      onClick: () => {
        this.roguePage.rogueMode.finishShopping();
      },
    });

    this.titleText = new Text("Bobo's Shop", {
      align: 'center',
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.titleText.position.set(5, 5);
    this.container.addChild(this.titleText);

    this.chatText = new Text("Welcome to bobo's. Buy something", {
      fontSize: 16,
      align: 'center',
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.chatText.position.set(5, 500);
    this.container.addChild(this.chatText);

    this.moneyText = new Text('', {
      fontSize: 20,
      align: 'center',
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.moneyText.position.set(500, 5);
    this.container.addChild(this.moneyText);

    this.container.visible = false;
  }

  showShop(shopItems, money) {
    this.refreshShop(shopItems, money);

    this.container.visible = true;

    return [...this.shopItemButtons, this.doneButton];
  }

  refreshShop(shopItems, money) {
    for (let i = 0; i < 6; i++) {
      const shopItemButton = this.shopItemButtons[i];
      const shopItem = shopItems[i];

      if (shopItem === undefined) {
        shopItemButton.showSoldOut();
      } else {
        shopItemButton.showShopItem(shopItem, () => {
          this.roguePage.rogueMode.buyShopItem(i);
        });
      }
    }

    this.moneyText.text = `Zynk: $${money}`;
  }

  hide() {
    this.container.visible = false;
  }
}
