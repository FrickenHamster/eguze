import { Container, Graphics, Text } from 'pixi.js';
import { COLORS } from '../theme/colors.js';
import { getEquipBase } from '../equips/EquipBase.js';

export default class NaviDetailsPanel {
  constructor(layer, { x, y }) {
    this.container = new Container();
    this.container.position.set(x, y);

    layer.addChild(this.container);

    this.background = new Graphics();
    this.background.beginFill(COLORS.PANEL_BACKGROUND);
    this.background.drawRect(0, 0, 400, 180);
    this.background.endFill();
    this.container.addChild(this.background);

    this.titleText = new Text('Navi Info', {
      fontSize: 22,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.titleText.position.set(5, 5);
    this.container.addChild(this.titleText);

    this.healthText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.healthText.position.set(20, 40);
    this.container.addChild(this.healthText);

    this.busterText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.busterText.position.set(20, 60);
    this.container.addChild(this.busterText);

    this.moneyText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.moneyText.position.set(20, 80);
    this.container.addChild(this.moneyText);

    this.equipText = new Text('', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.equipText.position.set(200, 10);
    this.container.addChild(this.equipText);

    this.container.visible = false;
  }

  show(rogueMode) {
    this.rogueMode = rogueMode;
    this.container.visible = true;
    this.refresh();
  }

  refresh() {
    const naviData = this.rogueMode.naviGear.getNaviData();

    const equipBases = this.rogueMode.naviGear.equipments.map(e =>
      getEquipBase(e.equipBaseId),
    );

    this.equipText.text = 'Equipment\n';
    for (const eb of equipBases) {
      this.equipText.text += `${eb.name}\n`;
    }

    this.healthText.text = `Health: ${naviData.health} / ${naviData.maxHealth}`;
    this.busterText.text = `Buster: ${naviData.busterPower}`;

    this.moneyText.text = `Zynk: ${this.rogueMode.zenny}`;
  }
}
