import { Container, Graphics } from 'pixi.js';
import RogueMapCard from './RogueMapCard.js';
import { COLORS } from '../../theme/colors.js';

export default class RogueMapView {
  constructor(layer, { x, y }) {
    this.layer = layer;
    this.container = new Container();
    this.container.position.set(x, y);
    layer.addChild(this.container);

    // Grid config
    this.cellSize = 180;
    this.viewWidth = 800; // Screen width
    this.viewHeight = 600; // Screen height

    this.displayDepth = 8;

    this.nodesContainer = new Container();
    this.container.addChild(this.nodesContainer);

    this.cardsContainer = new Container();
    this.container.addChild(this.cardsContainer);

    this.nodes = [];
    this.nodePool = [];

    this.playerIndicator = new Graphics();
    this.playerIndicator.beginFill(0x00e676);
    this.playerIndicator.lineStyle(2, 0xffffff);
    this.playerIndicator.drawCircle(0, 0, 8);
    this.playerIndicator.endFill();
    this.container.addChild(this.playerIndicator);

    this.cardRows = [];

    this.rowContainers = [];

    this.cardsContainer.sortableChildren = true;
    for (let i = 0; i < this.displayDepth; i++) {
      const container = new Container();
      this.rowContainers[i] = container;
      container.zIndex = this.displayDepth - i;
      this.cardsContainer.addChild(container);
    }

    this.container.visible = false;
  }

  showMap(rogueMode, rows) {
    this.rogueMode = rogueMode;
    const { map } = rogueMode;

    // Calculate focal center so scaling happens from the player's view rather than the map's left edge
    const targetX = this.rogueMode.playerX * this.cellSize + this.cellSize / 2;
    const targetY = -this.rogueMode.playerY * this.cellSize - this.cellSize / 2;

    for (let i = 0; i < this.displayDepth; i++) {
      this.cardRows[i] = [];
      for (let j = 0; j < map.width; j++) {
        const card = new RogueMapCard(this.rowContainers[i]);
        this.cardRows[i][j] = card;
      }
    }

    this.updateRows(this.rogueMode.playerX, this.rogueMode.playerY);

    // Position player indicator
    this.playerIndicator.position.set(targetX, targetY);

    this.container.visible = true;
  }

  updateRows(playerX, playerY) {
    const targetX = playerX * this.cellSize;
    const targetY = -playerY * this.cellSize - this.cellSize / 2;

    for (let i = 0; i < this.displayDepth; i++) {
      const yy = playerY + 1 + i;

      const depthScale = Math.pow(0.92, i);
      this.rowContainers[i].scale.x = depthScale;
      this.rowContainers[i].scale.y = depthScale;

      // Pivot around targetX to keep the focal point centered while scaling
      this.rowContainers[i].pivot.x = targetX;
      this.rowContainers[i].position.x = targetX;

      this.rowContainers[i].position.y = -i * 65;
      for (let j = 0; j < this.rogueMode.map.width; j++) {
        const card = this.cardRows[i][j];
        const option = this.rogueMode.map.getCell(j, yy);
        card.showMapOption({
          option,
          onClick: () => {
            this.rogueMode.moveToNode(option.x, option.y);
            this.rogueMode.activateNode(option);
          },
        });
      }
    }

    // Center the camera on the player, leaving some look-ahead space
    this.cardsContainer.position.set(
      this.viewWidth / 2 - targetX,
      0, //this.viewHeight * 0.75 - targetY, // Keep player fixed near bottom
    );

    this.checkMovableCards(playerX);
  }

  checkMovableCards(playerX) {
    for (const card of this.cardRows[0]) {
      if (!card?.option) continue;
      if (Math.abs(card.option.x - playerX) <= 1) {
        card.setReachable(true);
      } else {
        card.setReachable(false);
      }
    }
  }

  hide() {
    this.container.visible = false;
  }

  getActiveNodes() {
    // Return nodes in the first row (the clickable ones)
    return this.nodes.filter(n => n.container.interactive);
  }
}
