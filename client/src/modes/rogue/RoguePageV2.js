import { Container, Text, TextStyle } from 'pixi.js';
import RewardOption from '../RewardOption.js';
import NaviDetailsPanel from '../NaviDetailsPanel.js';
import BoboButton from '../BoboButton.js';
import ShopPanel from '../ShopPanel.js';
import RogueMapView from './RogueMapView.js';

export default class RoguePageV2 {
  constructor(gameManager, layer) {
    this.gameManager = gameManager;
    this.layer = layer;
    this.container = new Container();
    this.layer.addChildAt(this.container);

    this.mapView = new RogueMapView(this.container, { x: 0, y: 320 });

    this.libraryButton = new BoboButton(this.container);
    this.libraryButton.show({
      label: 'Folder',
      x: 50,
      y: 50,
      onClick: () => {
        this.rogueMode.selectFolder();
      },
    });

    this.naviDetailsPanel = new NaviDetailsPanel(this.container, {
      x: 10,
      y: 400,
    });

    this.rewardsContainer = new Container();
    this.rewardOptions = [];
    for (let i = 0; i < 3; i++) {
      const rewardOption = new RewardOption(
        this.rewardsContainer,
        50 + 240 * i,
        120,
      );
      this.rewardOptions[i] = rewardOption;
    }
    this.container.addChild(this.rewardsContainer);
    this.rewardsContainer.visible = false;

    this.activeButtons = [];

    this.shopPanel = new ShopPanel(this, this.container, { x: 20, y: 20 });

    this.debugText = new Text(
      '',
      new TextStyle({
        fill: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowBlur: 4,
        dropShadowDistance: 2,
      }),
    );
    this.debugText.position.set(700, 10);
    this.container.addChild(this.debugText);

    this.container.visible = false;
  }

  updatePosition(playerX, playerY) {
    this.mapView.updateRows(playerX, playerY);
    this.resetMapButtons();

    this.debugText.text = `Pos: (${playerX}, ${playerY})`;
  }

  get rogueMode() {
    return this.gameManager.rogueMode;
  }

  showRogueMode() {
    this.naviDetailsPanel.show(this.rogueMode);
    this.container.visible = true;
  }

  showMap() {
    this.hideContainers();
    this.mapView.show();
    this.resetMapButtons();
  }

  resetMapButtons() {
    this.resetActiveButtons();

    this.activeButtons = [...this.mapView.movableCards, this.libraryButton];

    if (this.activeButtons.length > 0) {
      this.currentButtonInd = 0;
      this.currentButton = this.activeButtons[0];
      this.currentButton.highlight?.();
    }
  }

  showRewards(options) {
    this.hideContainers();
    this.resetActiveButtons();

    for (let i = 0; i < options.length; i++) {
      const option = options[i];
      const rewardOption = this.rewardOptions[i];
      rewardOption.showOption(option, option.onClick);
      this.activeButtons.push(rewardOption);
    }

    this.rewardsContainer.visible = true;
  }

  showShop(shopItems, money) {
    const buttons = this.shopPanel.showShop(shopItems, money);
    this.resetActiveButtons();
    this.activeButtons = buttons;
  }

  nextButton() {
    this.currentButtonInd =
      this.currentButtonInd !== undefined ? this.currentButtonInd + 1 : 0;

    if (this.currentButtonInd >= this.activeButtons.length) {
      this.currentButtonInd = 0;
    }

    this.currentButton?.unHighlight?.();
    this.currentButton = this.activeButtons[this.currentButtonInd];
    this.currentButton?.highlight?.();
  }

  prevButton() {
    this.currentButtonInd =
      this.currentButtonInd !== undefined ? this.currentButtonInd - 1 : 0;

    if (this.currentButtonInd < 0) {
      this.currentButtonInd = this.activeButtons.length - 1;
    }
    this.currentButton?.unHighlight?.();
    this.currentButton = this.activeButtons[this.currentButtonInd];
    this.currentButton?.highlight?.();
  }

  logicStep() {
    if (this.gameManager.gameKeys.controls.moveRight.pressed) {
      this.nextButton();
    }
    if (this.gameManager.gameKeys.controls.moveLeft.pressed) {
      this.prevButton();
    }
    if (this.gameManager.gameKeys.controls.useChip.pressed) {
      this.activeButtons[this.currentButtonInd]?.onClick?.();
    }
  }

  resetActiveButtons() {
    this.currentButton?.unHighlight?.();
    this.currentButtonInd = undefined;
    this.activeButtons = [];
  }

  hideContainers() {
    this.rewardsContainer.visible = false;
    this.mapView.hide();
    this.shopPanel.hide();
  }

  hide() {
    this.container.visible = false;
  }
}
