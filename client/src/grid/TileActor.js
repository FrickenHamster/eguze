import { Assets, Container, Graphics, Sprite } from 'pixi.js';
import { TILE_HEIGHT, TILE_WIDTH } from '#config/gridConstants';
import { TILE_TYPE_IDS } from 'eguze-engine/grid/Tile.js';

const TILE_SPRITES = {
  [TILE_TYPE_IDS.NORMAL]: 'normal',
  [TILE_TYPE_IDS.CRACKED]: 'cracked',
  [TILE_TYPE_IDS.BROKEN]: 'broken',
  [TILE_TYPE_IDS.GRASS]: 'grass-panel',
  [TILE_TYPE_IDS.ICE]: 'ice',
  [TILE_TYPE_IDS.LAVA]: 'lava-panel',
};

export default class TileActor {
  constructor(gridActor, layer) {
    this.gridActor = gridActor;
    this.layer = layer;
    this.container = new Container();
    this.layer.addChild(this.container);

    this.typeSprite = new Sprite();
    this.container.addChild(this.typeSprite);

    this.highlightGraphics = new Graphics();

    this.highlightGraphics.beginFill(0xe8e400, 0.8);
    this.highlightGraphics.drawRect(0, 0, TILE_WIDTH, TILE_HEIGHT);
    this.highlightGraphics.endFill();
    this.highlightGraphics.visible = false;

    this.container.addChild(this.highlightGraphics);

    this.flashGraphics = new Graphics();

    this.flashGraphics.beginFill(0xff0000, 0.8);
    this.flashGraphics.drawRect(0, 0, TILE_WIDTH, TILE_HEIGHT);
    this.flashGraphics.endFill();
    this.flashGraphics.visible = false;

    this.flashTimer = -1;

    this.container.addChild(this.flashGraphics);

    this.borderSprite = new Sprite();
    this.container.addChild(this.borderSprite);
  }

  spawn(gridX, gridY, tile) {
    this.tile = tile;
    this.container.position.set(gridX * TILE_WIDTH, gridY * TILE_HEIGHT);

    this.highlightCount = 0;

    this.redraw();
  }

  changeTeam(team) {
    this.team = team;
    this.redraw();
  }

  logicStep({ tickCount }) {
    if (this.tile.team === 3) {
      const spr = tickCount % 8 > 4 ? 'red-border' : 'blue-border';
      this.borderSprite.texture = Assets.get(spr);
    }
    if (this.flashTimer > 0) {
      this.flashTimer--;
      if (this.flashTimer === 0) {
        this.flashGraphics.visible = false;
        this.flashTimer = -1;
      }
    }
  }

  showFlash(duration, color = 'red') {
    this.flashGraphics.clear();
    this.flashGraphics.beginFill(color, 0.8);
    this.flashGraphics.drawRect(0, 0, TILE_WIDTH, TILE_HEIGHT);
    this.flashGraphics.endFill();
    this.flashTimer = duration;
    this.flashGraphics.visible = true;
  }

  redraw() {
    const borderSpr =
      this.tile.team === this.gridActor.gameWorld.selfTeam
        ? 'red-border'
        : 'blue-border';

    this.borderSprite.texture = Assets.get(borderSpr);

    const ss = Assets.get(TILE_SPRITES[this.tile.type]);

    this.typeSprite.texture = ss;
  }

  incHighlight() {
    if (this.highlightCount === 0) this.highlightGraphics.visible = true;
    this.highlightCount++;
  }

  decHighlight() {
    this.highlightCount--;
    if (this.highlightCount === 0) this.highlightGraphics.visible = false;
  }

  reset() {
    this.highlightCount = 0;
    this.highlightGraphics.visible = false;
    this.flashGraphics.visible = false;
  }
}
