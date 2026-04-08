import { Assets, Container, Graphics, Sprite, Text } from 'pixi.js';
import ChipActor from './ChipActor.js';
import { getConfig } from '#config';
import { COLORS } from '../theme/colors.js';

const config = getConfig();

export default class ChipActorsManager {
  constructor(gameWorld, layer) {
    this.gameWorld = gameWorld;
    this.layer = layer;

    this.container = new Container();
    this.container.position.set(10, 30);

    this.background = new Graphics();
    this.background.beginFill(0x888888, 0.8);
    this.background.drawRect(0, 0, 390, 450);
    this.background.endFill();
    this.container.addChild(this.background);

    this.handBackground = new Graphics();
    this.handBackground.beginFill(COLORS.PANEL_BACKGROUND, 0.7);
    this.handBackground.drawRect(0, 0, 780, 120);
    this.handBackground.position.set(0, 480);
    this.handBackground.endFill();
    this.container.addChild(this.handBackground);

    this.detailName = new Text('', {
      fontSize: 16,
    });

    this.detailName.position.set(20, 20);
    this.container.addChild(this.detailName);

    this.iconSprite = new Sprite();
    this.iconSprite.anchor.set(0.5, 0.5);
    this.iconSprite.position.set(80, 120);
    this.container.addChild(this.iconSprite);

    this.descriptionText = new Text('', {
      fontSize: 16,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });

    this.descriptionText.position.set(20, 180);
    this.container.addChild(this.descriptionText);

    this.statsText = new Text('', {
      fontSize: 18,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.statsText.position.set(20, 260);
    this.container.addChild(this.statsText);

    this.chipActors = [];
    for (let i = 0; i < 8; i++) {
      const chipActor = new ChipActor(this.handBackground, 10 + i * 70, 20);
      this.chipActors.push(chipActor);
    }

    this.chosenChipActors = [];
    for (let i = 0; i < 5; i++) {
      const chipActor = new ChipActor(this.container, 20 + i * 70, 360);
      this.chosenChipActors.push(chipActor);
    }

    this.okContainer = new Container();
    this.handBackground.addChild(this.okContainer);
    this.highlightGraphics = new Graphics();
    this.highlightGraphics.beginFill(0x00ff00);
    this.highlightGraphics.drawRect(-5, -5, 70, 50);
    this.highlightGraphics.visible = false;
    this.okContainer.addChild(this.highlightGraphics);

    this.okButton = new Graphics();
    this.okButton.beginFill(COLORS.BOBO);
    this.okButton.drawRect(0, 0, 60, 40);
    this.okText = new Text('OK');
    this.okButton.addChild(this.okText);
    this.okContainer.addChild(this.okButton);
    this.okContainer.position.set(640, 20);

    this.maxChips = 5;

    layer.addChild(this.container);
    this.container.visible = false;
  }

  showHand(chipFolder) {
    this.maxChips = chipFolder.handSize;

    this.chipFolder = chipFolder;
    chipFolder.fillHand();
    const hand = chipFolder.hand;
    this.hand = hand;
    this.selectIndex = 0;

    this.chosenChips = [];

    for (let i = 0; i < hand.length; i++) {
      const chipActor = this.chipActors[i];
      const chip = hand[i];
      if (chip) {
        chipActor.show(chip);
        chipActor.unHighlight();
        chipActor.unChoose();
      } else {
        chipActor.hide();
      }
    }

    this.chipActors[this.selectIndex].highlight();
    this.updateChosenChipActors();
    this.highlightGraphics.visible = false;
    this.container.visible = true;
  }

  showNetHand(chips) {
    this.selectIndex = 0;

    this.chosenChips = [];

    this.hand = chips;

    for (let i = 0; i < 5; i++) {
      const chipActor = this.chipActors[i];
      const chip = chips[i];
      if (chip) {
        chipActor.show(chip);
        chipActor.unHighlight();
        chipActor.unChoose();
      } else {
        chipActor.hide();
      }
    }

    this.chipActors[this.selectIndex].highlight();

    this.updateChosenChipActors();
    this.highlightGraphics.visible = false;
    this.container.visible = true;
  }

  left() {
    if (this.selectIndex === this.maxChips) {
      this.highlightGraphics.visible = false;
    } else {
      this.chipActors[this.selectIndex].unHighlight();
    }

    this.selectIndex -= 1;
    if (this.selectIndex < 0) this.selectIndex = this.maxChips;

    if (this.selectIndex === this.maxChips) {
      this.highlightGraphics.visible = true;
    } else {
      this.chipActors[this.selectIndex].highlight();
      this.showChipActor(this.chipActors[this.selectIndex]);
    }
  }

  right() {
    if (this.selectIndex === this.maxChips) {
      this.highlightGraphics.visible = false;
    } else {
      this.chipActors[this.selectIndex].unHighlight();
    }

    this.selectIndex += 1;

    if (this.selectIndex > this.maxChips) this.selectIndex = 0;
    if (this.selectIndex === this.maxChips) {
      this.highlightGraphics.visible = true;
    } else {
      this.chipActors[this.selectIndex].highlight();
      this.showChipActor(this.chipActors[this.selectIndex]);
    }
  }

  selectConfirmButton() {
    if (this.selectIndex === this.maxChips) return;

    this.chipActors[this.selectIndex].unHighlight();
    this.selectIndex = this.maxChips;
    this.highlightGraphics.visible = true;
  }

  select() {
    if (this.selectIndex === this.maxChips) {
      this.confirm();
      return;
    }

    const chipActor = this.chipActors[this.selectIndex];
    const ind = this.chosenChips.indexOf(chipActor.chip);

    if (config.handCheck && !this.canBeSelected(chipActor.chip)) {
      return;
    }

    if (ind === -1) {
      this.chosenChips.push(chipActor.chip);
      chipActor.choose();
    } else {
      this.chosenChips.splice(ind, 1);
      chipActor.unChoose();
    }

    this.updateChosenChipActors();
    this.updateHandChipActors();
  }

  deselect() {
    if (this.chosenChips.length === 0) return;
    const hand = this.hand;
    const removed = this.chosenChips.pop();
    const ind = hand.indexOf(removed);
    if (ind === -1) {
      console.log('deselecting nonexistent chip');
      return;
    }
    this.chipActors[ind].unChoose();
    this.updateChosenChipActors();
    this.updateHandChipActors();
  }

  allowedChips() {
    const uniqueChipIdMap = {};
    const uniqueChipCodeMap = {};
    let wild = 0;
    for (const chosen of this.chosenChips) {
      uniqueChipIdMap[chosen.chipBaseId] = true;
      if (chosen.code !== '*') uniqueChipCodeMap[chosen.code] = true;
      else {
        wild++;
      }
    }
    const uniqueChipIds = Object.keys(uniqueChipIdMap);
    const uniqueChipCodes = Object.keys(uniqueChipCodeMap);
    let allowedChipBaseIds =
      uniqueChipIds[0] === undefined ? 'any' : parseInt(uniqueChipIds[0]);
    let allowedChipCodes = uniqueChipCodes[0] || 'any';
    if (uniqueChipCodes.length > 1) {
      allowedChipCodes = 'none';
    }
    if (uniqueChipIds.length > 1) {
      allowedChipBaseIds = 'none';
    }

    return {
      allowedChipBaseIds,
      allowedChipCodes,
    };
  }

  canBeSelected(chip) {
    const { allowedChipBaseIds, allowedChipCodes } = this.allowedChips();

    return (
      allowedChipBaseIds === 'any' ||
      chip.chipBaseId === allowedChipBaseIds ||
      allowedChipCodes === 'any' ||
      chip.code === allowedChipCodes ||
      (allowedChipCodes !== 'none' && chip.code === '*')
    );
  }

  updateChosenChipActors() {
    for (let i = 0; i < 5; i++) {
      const chosenChip = this.chosenChips[i];
      const chosenActor = this.chosenChipActors[i];
      if (chosenChip) {
        chosenActor.show(chosenChip);
      } else {
        chosenActor.hide();
      }
    }
  }

  updateHandChipActors() {
    const { allowedChipBaseIds, allowedChipCodes } = this.allowedChips();
    for (let i = 0; i < this.chipActors.length; i++) {
      const chipActor = this.chipActors[i];
      if (chipActor.chip) {
        if (this.chosenChips.indexOf(chipActor.chip) !== -1) {
          chipActor.choose();
        } else if (this.canBeSelected(chipActor.chip)) {
          chipActor.unChoose();
        } else {
          chipActor.choose();
        }
      } else {
        chipActor.hide();
      }
    }
  }

  showChipActor(chipActor) {
    this.detailName.text = chipActor.chipBase.name;
    this.iconSprite.texture = Assets.get(chipActor.chipBase.detailSpriteKey);
    this.descriptionText.text = chipActor.chipBase.toolTipText;

    this.statsText.text = '';
    if (chipActor.chipBase.damage) {
      this.statsText.text += `Damage: ${chipActor.chipBase.damage}\n`;
    }
    if (chipActor.chipBase.heal) {
      this.statsText.text += `Heal: ${chipActor.chipBase.heal}\n`;
    }
    if (chipActor.chipBase.health) {
      this.statsText.text += `Health: ${chipActor.chipBase.health}\n`;
    }
  }

  confirm() {
    this.gameWorld.handleCustomConfirm();
  }

  hide() {
    this.container.visible = false;
  }
}
