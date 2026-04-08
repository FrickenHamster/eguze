import { Container, Graphics, Text } from 'pixi.js';
import FolderChipActor from './FolderChipActor.js';
import { COLORS } from '../theme/colors.js';

const HEADER_HEIGHT = 50;
export default class ChipScroller {
  constructor(layer, { x, y, height, allowAmount, headerText, onHighlight }) {
    this.allowAmount = allowAmount;
    this.onHighlight = onHighlight;

    this.container = new Container();
    layer.addChild(this.container);

    this.container.position.set(x, y);

    this.showHeight = height - 50;

    this.chipBackground = new Graphics();
    this.chipBackground.beginFill(COLORS.PANEL_BACKGROUND);
    this.chipBackground.drawRect(0, 0, 240, height);
    this.chipBackground.endFill();
    this.container.addChild(this.chipBackground);

    this.contentContainer = new Container();
    this.contentContainer.position.set(0, HEADER_HEIGHT);
    this.container.addChild(this.contentContainer);

    this.chipContainer = new Container();
    this.contentContainer.addChild(this.chipContainer);

    this.maskbobo = new Graphics();
    this.maskbobo.beginFill(0xfe0234);
    this.maskbobo.drawRect(0, 0, 300, this.showHeight);
    this.maskbobo.endFill();
    this.maskbobo.isMask = true;
    this.contentContainer.addChild(this.maskbobo);
    this.chipContainer.mask = this.maskbobo;

    this.chipContainer.position.set(0, 0);
    this.maskbobo.position.set(0, 0);

    this.scrollbar = new Graphics();
    this.contentContainer.addChild(this.scrollbar);

    this.headerText = new Text(headerText, {
      fontSize: 24,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.headerText.position.set(10, 10);
    this.container.addChild(this.headerText);
  }

  showInv(inv) {
    this.inv = inv;
    if (this.allowAmount) {
      this.showChips(inv.chipAmounts());
    } else {
      this.showChips(inv.chips);
    }
  }

  showChips(chips) {
    this.chips = chips;
    this.height = 60 * chips.length;
    this.viewY = 0;

    if (this.height > this.showHeight) {
      this.scrollbar.beginFill(COLORS.SLIDER);
      this.scrollbar.drawRect(
        0,
        0,
        20,
        (this.showHeight * this.showHeight) / this.height,
      );
      this.scrollbar.endFill();
      this.scrollbar.position.set(220, 0);
      this.scrollbar.visible = true;
    } else {
      this.scrollbar.visible = false;
    }

    this.chipActors = [];
    for (let i = 0; i < chips.length; i++) {
      const chipActor = new FolderChipActor(
        this.chipContainer,
        i,
        this.allowAmount,
        5,
        60 * i,
      );
      this.chipActors.push(chipActor);

      const chip = chips[i];
      chipActor.showChip(chip);
    }

    this.highlightIndex(0);
  }

  refresh() {
    if (this.allowAmount) {
      this.chips = this.inv.chipAmounts();
    }
    for (
      let i = 0;
      i < Math.max(this.chips.length, this.chipActors.length);
      i++
    ) {
      const chip = this.chips[i];
      let chipActor = this.chipActors[i];
      chipActor.unHighlight();

      if (chip) {
        if (!chipActor) {
          chipActor = new FolderChipActor(
            this.chipContainer,
            i,
            this.allowAmount,
            5,
            60 * i,
          );
          this.chipActors[i] = chipActor;
        }
        chipActor.showChip(this.chips[i]);
      } else {
        chipActor?.hide();
      }
      this.chipActors[this.highlightChipIndex].highlight();
    }
  }

  setChip(index, chip) {
    this.chipActors[index].showChip(chip);
  }

  moveUp(step = 1) {
    const ind = Math.max(0, this.highlightChipIndex - step);
    this.highlightIndex(ind);
  }

  moveDown(step = 1) {
    const ind = Math.min(this.chips.length - 1, this.highlightChipIndex + step);
    this.highlightIndex(ind);
  }

  centerView() {
    const topY = this.highlightChipIndex * 60;
    if (this.viewY > topY) {
      this.viewY = topY;
    }

    if (this.viewY + this.showHeight < topY + 60) {
      this.viewY = topY - this.showHeight + 60;
    }
  }

  highlightIndex(index) {
    if (this.chips.length === 0) return;
    this.chipActors[this.highlightChipIndex]?.unHighlight();
    this.highlightChipIndex = index;
    this.chipActors[this.highlightChipIndex].highlight();

    this.onHighlight?.(this.chips[index]);

    this.centerView();
  }

  logicStep() {
    this.chipContainer.position.y = -this.viewY;
    const posPer = this.viewY / this.height;
    this.scrollbar.position.y = this.showHeight * posPer;
  }

  focus() {
    if (this.chips.length === 0) return;
    this.chipActors[this.highlightChipIndex].highlight();
  }

  unFocus() {
    if (this.chips.length === 0) return;
    this.chipActors[this.highlightChipIndex].unHighlight();
  }

  getChip(pos) {
    return {
      chipBaseId: this.chips[pos].chipBaseId,
      code: this.chips[pos].code,
    };
  }
}
