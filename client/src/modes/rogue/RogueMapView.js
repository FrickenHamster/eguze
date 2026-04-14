import { Container, Graphics } from 'pixi.js';
import RogueMapCard from './RogueMapCard.js';

export default class RogueMapView {
  constructor(layer, { x, y }) {
    this.layer = layer;
    this.container = new Container();
    this.container.position.set(x, y);
    layer.addChild(this.container);

    // Grid config
    this.cellSize = 180;
    this.viewWidth = 800; // Screen width

    this.displayDepth = 8;

    this.cardsContainer = new Container();
    this.container.addChild(this.cardsContainer);

    this.cardRows = [];

    this.rowContainers = [];

    this.cardsContainer.sortableChildren = true;
    for (let i = 0; i < this.displayDepth; i++) {
      const container = new Container();
      this.rowContainers[i] = container;
      container.zIndex = this.displayDepth - i;
      this.cardsContainer.addChild(container);
    }

    this.movableCards = [];

    this.container.visible = false;
  }

  showMap(rogueMode) {
    this.rogueMode = rogueMode;
    const { map } = rogueMode;

    for (let i = 0; i < this.displayDepth; i++) {
      this.cardRows[i] = [];
      for (let j = 0; j < map.width; j++) {
        const card = new RogueMapCard(this.rowContainers[i]);
        this.cardRows[i][j] = card;
      }
    }

    this.updateRows(this.rogueMode.playerX, this.rogueMode.playerY);

    this.container.visible = true;
  }

  updateRows(playerX, playerY) {
    const targetX = playerX * this.cellSize;

    for (let i = 0; i < this.displayDepth; i++) {
      const yy = playerY + 1 + i;

      const depthScale = Math.pow(0.93, i);
      this.rowContainers[i].scale.x = depthScale;
      this.rowContainers[i].scale.y = depthScale;

      // Pivot around targetX to keep the focal point centered while scaling
      this.rowContainers[i].pivot.x = targetX;
      this.rowContainers[i].position.x = targetX;

      this.rowContainers[i].position.y = -i * 65 * depthScale;
      for (let j = 0; j < this.rogueMode.map.width; j++) {
        const card = this.cardRows[i][j];
        const node = this.rogueMode.map.getNode(j, yy);
        card.showMapNode({
          node,
          onClick: () => {
            this.rogueMode.moveToNode(node.x, node.y);
            this.rogueMode.activateNode(node);
          },
        });
      }
    }

    // Center the camera on the player, leaving some look-ahead space
    this.cardsContainer.position.set(this.viewWidth / 2 - targetX, 0);

    this.checkMovableCards(playerX);
  }

  checkMovableCards(playerX) {
    this.movableCards = [];
    for (const card of this.cardRows[0]) {
      if (!card?.node) continue;
      if (Math.abs(card.node.x - playerX) <= 1) {
        this.movableCards.push(card);
        card.setReachable(true);
      } else {
        card.setReachable(false);
      }
    }
  }

  show() {
    this.container.visible = true;
  }

  hide() {
    this.container.visible = false;
  }
}
