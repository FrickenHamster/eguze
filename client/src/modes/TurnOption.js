import { Assets, Container, Graphics, Sprite, Text } from 'pixi.js';
import { COLORS } from '../theme/colors.js';
import { getEncounterBase } from 'eguze-engine/encounters/EncounterBase.js';

export default class TurnOption {
  constructor(layer, x, y) {
    this.layer = layer;
    this.container = new Container();
    layer.addChild(this.container);

    this.highlightGraphics = new Graphics();
    this.highlightGraphics.beginFill(0x00ff00);
    this.highlightGraphics.drawRect(-5, -5, 210, 260);
    this.highlightGraphics.endFill();
    this.highlightGraphics.visible = false;
    this.container.addChild(this.highlightGraphics);

    this.background = new Graphics();
    this.background.beginFill(COLORS.PANEL_BACKGROUND);
    this.background.drawRect(0, 0, 200, 250);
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

    this.iconSprite = new Sprite();
    this.iconSprite.anchor.set(0.5, 0.5);
    this.iconSprite.position.set(100, 100);
    this.container.addChild(this.iconSprite);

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

  showTurnOption({ turn, onClick }) {
    if (turn.hidden) {
      this.iconSprite.texture = Assets.get('question-mark-icon');
      this.nameText.text = 'Mystery';
      this.detailsText.text = 'bobo!';
    } else {
      switch (turn.type) {
        case 'virusBattle': {
          const encounterBase = getEncounterBase(turn.encounterBaseId);
          this.nameText.text = `Virus Encounter`;
          this.iconSprite.texture = Assets.get('skull-icon');
          this.detailsText.text = `Danger Level: ${encounterBase.powerLevel}\nReward: ${turn.reward}`;
          break;
        }

        case 'bossBattle': {
          this.nameText.text = `Boss Encounter`;
          this.iconSprite.texture = Assets.get('skull-icon');
          this.detailsText.text = `Reward: ${turn.reward}`;
          break;
        }

        case 'shop': {
          this.iconSprite.texture = Assets.get('donki-icon');
          this.nameText.text = `Shop`;
          this.detailsText.text = 'donki hotei';
          break;
        }
      }
    }

    this.onClick = onClick;

    this.container.visible = true;
  }

  highlight() {
    this.highlightGraphics.visible = true;
  }

  unHighlight() {
    this.highlightGraphics.visible = false;
  }

  hide() {
    this.container.visible = false;
  }
}
