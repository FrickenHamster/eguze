import { Container, Graphics, Text } from 'pixi.js';
import { getChipBase } from 'eguze-engine/chips/ChipBase.js';

export default class BattleUi {
  constructor(layer) {
    this.layer = layer;
    this.container = new Container();
    layer.addChild(this.container);

    this.chipText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.chipText.position.set(5, 550);
    this.container.addChild(this.chipText);

    this.healthText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });

    this.healthText.position.set(5, 5);
    this.container.addChild(this.healthText);

    this.customContainer = new Container();
    this.container.addChild(this.customContainer);

    this.customBack = new Graphics();
    this.customBack.lineStyle(2, 0x34163);
    this.customBack.beginFill(0x34163);
    this.customBack.drawRect(0, 0, 450, 20);
    this.customBack.endFill();

    this.customContainer.addChild(this.customBack);

    this.customBar = new Graphics();
    this.customBar.beginFill(0x00e8e5);
    this.customBar.drawRect(0, 0, 450, 20);
    this.customBar.endFill();
    this.customContainer.addChild(this.customBar);

    this.customContainer.position.set(175, 50);
  }

  showNavi(navi) {
    this.navi = navi;
  }

  setCustom(percent) {
    this.customBar.scale.x = percent;
  }

  update() {
    if (!this.navi) return;
    if (this.navi.chipFolder.naviChips[0]) {
      const chipBase = getChipBase(
        this.navi.chipFolder.naviChips[0].chipBaseId,
      );
      this.chipText.text = chipBase.name;
      this.chipText.visible = true;
    } else {
      this.chipText.visible = false;
    }

    this.healthText.text = this.navi.health;
  }
}
