import { Container, Graphics, Text } from 'pixi.js';
import { COLORS } from '../theme/colors.js';
import RewardOption from './RewardOption.js';
import NaviDetailsPanel from './NaviDetailsPanel.js';
import TurnOption from './TurnOption.js';
import BoboButton from './BoboButton.js';
import ShopPanel from './ShopPanel.js';

export default class RoguePage {
  constructor(gameManager, layer) {
    this.gameManager = gameManager;
    this.layer = layer;
    this.container = new Container();
    this.layer.addChildAt(this.container);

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

    this.optionsContainer = new Container();
    this.container.addChild(this.optionsContainer);

    this.pathOptions = [];
    for (let i = 0; i < 3; i++) {
      const pathOptions = new TurnOption(
        this.optionsContainer,
        50 + 240 * i,
        120,
      );
      this.pathOptions[i] = pathOptions;
    }

    this.optionsContainer.visible = false;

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

    this.container.visible = false;
  }

  showTurn(turns) {
    this.hideContainers();

    this.resetActiveButtons();

    for (let i = 0; i < 3; i++) {
      const turn = turns[i];
      const pathOption = this.pathOptions[i];
      if (turn) {
        pathOption.showTurnOption({
          turn,
          onClick: () => {
            this.rogueMode.selectTurn(turn);
          },
        });
        this.activeButtons.push(pathOption);
      } else {
        pathOption.hide();
      }
    }

    this.activeButtons.push(this.libraryButton);

    this.optionsContainer.visible = true;
  }

  showRogueMode(rogueMode) {
    this.rogueMode = rogueMode;

    this.naviDetailsPanel.show(rogueMode);

    this.container.visible = true;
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

    this.currentButton?.unHighlight();
    this.currentButton = this.activeButtons[this.currentButtonInd];
    this.currentButton.highlight();
  }

  prevButton() {
    this.currentButtonInd =
      this.currentButtonInd !== undefined ? this.currentButtonInd - 1 : 0;

    if (this.currentButtonInd < 0) {
      this.currentButtonInd = this.activeButtons.length - 1;
    }
    this.currentButton?.unHighlight();
    this.currentButton = this.activeButtons[this.currentButtonInd];
    this.currentButton.highlight();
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
    this.currentButton?.unHighlight();
    this.currentButtonInd = undefined;
    this.activeButtons = [];
  }

  hideContainers() {
    this.rewardsContainer.visible = false;
    this.optionsContainer.visible = false;
    this.shopPanel.hide();
  }

  hide() {
    this.container.visible = false;
  }
}
