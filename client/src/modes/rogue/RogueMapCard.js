import { Assets, Container, Sprite, Graphics, Text } from 'pixi.js';
import { getEncounterBase } from 'eguze-engine/encounters/EncounterBase.js';
import { COLORS } from '../../theme/colors.js';

export default class RogueMapCard {
  constructor(layer) {
    this.layer = layer;
    this.container = new Container();
    layer.addChild(this.container);

    this.highlightGraphics = new Graphics();
    this.highlightGraphics.beginFill(0x00ff00);
    this.highlightGraphics.drawRect(-80, -100, 160, 200);
    this.highlightGraphics.endFill();
    this.highlightGraphics.visible = false;
    this.container.addChild(this.highlightGraphics);

    this.background = new Graphics();
    this.background.lineStyle(3, 0xffffff, 1);
    this.background.beginFill(COLORS.PANEL_BACKGROUND);
    this.background.drawRect(-75, -95, 150, 190);
    this.background.endFill();
    this.container.addChild(this.background);

    this.iconSprite = new Sprite();
    this.iconSprite.anchor.set(0.5, 0.5);
    this.iconSprite.scale.set(0.6); // Scale down the icon to fit in circle
    this.container.addChild(this.iconSprite);

    this.nameText = new Text('', {
      fontSize: 10,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 2,
      align: 'center',
    });
    this.nameText.anchor.set(0.5, 0);
    this.nameText.position.set(0, -75);
    this.container.addChild(this.nameText);

    this.container.interactive = true;
    this.container.on('pointerup', () => {
      this.onClick?.();
    });
  }

  showMapOption({ option, onClick, isReachable }) {
    if (!option) {
      this.hide();
      return;
    }
    this.option = option;
    this.container.position.x = option.x * 180;

    // Reset tint/scale in case coming from pool
    this.background.tint = 0xffffff;
    this.iconSprite.scale.set(0.6);
    this.background.scale.set(1.0);

    if (option.hidden) {
      this.iconSprite.texture = Assets.get('question-mark-icon');
      this.nameText.text = 'Mystery';
    } else {
      switch (option.type) {
        case 'virusBattle': {
          const encounterBase = getEncounterBase(option.encounterBaseId);
          this.nameText.text = `Lv.${encounterBase.powerLevel}`;
          this.iconSprite.texture = Assets.get('skull-icon');
          this.background.tint = 0xffa07a; // Light Salmon for virus
          break;
        }
        case 'bossBattle':
        case 'boss': {
          this.nameText.text = `BOSS`;
          this.iconSprite.texture = Assets.get('skull-icon');
          this.background.tint = 0xff4500; // OrangeRed for boss
          this.iconSprite.scale.set(0.8);
          this.background.scale.set(1.3);
          break;
        }
        case 'shop': {
          this.iconSprite.texture = Assets.get('donki-icon');
          this.nameText.text = `Shop`;
          this.background.tint = 0xffd700; // Gold for shop
          break;
        }
        case 'start': {
          this.iconSprite.texture = null;
          this.nameText.text = `Start`;
          this.background.tint = 0x00fa9a; // MediumSpringGreen
          break;
        }
        default: {
          this.nameText.text = option.type;
          this.iconSprite.texture = null;
          break;
        }
      }
    }

    this.onClick = onClick;
    this.container.interactive = false;

    this.setReachable(false);

    this.container.visible = true;
  }

  highlight() {
    this.highlightGraphics.visible = true;
  }

  unHighlight() {
    this.highlightGraphics.visible = false;
  }

  setReachable(reachable) {
    this.isReachable = reachable;
    if (reachable) {
      this.container.interactive = true;
      this.container.alpha = 1;
    } else {
      this.container.interactive = false;
      this.container.alpha = 0.6;
    }
  }

  hide() {
    this.container.visible = false;
  }
}
