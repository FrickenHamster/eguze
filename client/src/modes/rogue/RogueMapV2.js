import Prando from 'prando';
import { getBossOptions, getRandomEncounterBase } from 'eguze-engine';
import { weightedRandom } from 'eguze-engine/utils/random.js';

const THICKNESS_OPTIONS = [
  { value: 1, weight: 4 },
  { value: 2, weight: 5 },
  { value: 3, weight: 2 },
];

const REWARD_OPTIONS = [
  {
    value: 'chip',
    weight: 15,
  },
  /*{
    value: 'stat',
    weight: 6,
  },*/
  {
    value: 'equip',
    weight: 10,
  },
  {
    value: 'mystery',
    weight: 0,
  },
];

export default class RogueMapV2 {
  constructor() {
    this.width = 50;
    this.height = 20;
    this.nodes = [];
    this.edges = [];
    this.grid = []; // The 2D grid overlay
    this.nodeDistance = 10;
  }

  generate(seed) {
    this.rand = new Prando(seed);
    this.nodes = [];
    this.edges = [];
    this.grid = [];
    for (let y = 0; y < this.height; y++) {
      this.grid[y] = Array(this.width).fill(null);
    }
    this.nodeCounter = 0;

    this.startX = Math.floor(this.width / 2);
    this.startY = 0;
    this.bossX = this.startX + this.rand.nextInt(-10, 10);
    this.bossY = this.height - 1;

    const startNode = this._addNode(this.startX, this.startY, 'start');

    this.runners = [];
    const initialRunners = 3;
    for (let i = 0; i < initialRunners; i++) {
      const side = (i / (initialRunners - 1)) * 2 - 1; // -1, 0, 1
      this.runners.push({
        x: this.startX,
        y: this.startY,
        parentIds: [startNode.id],
        stepsSinceNode: 0,
        mergeImmunity: 15,
        biasX: side, // Persistent direction
      });
    }

    const maxRunners = 16;
    const splitChance = 0.12;
    const midY = this.height / 2;

    for (let y = 0; y < this.height - 1; y++) {
      const currentY = y + 1;
      const nextRunners = [];

      for (let j = 0; j < this.runners.length; j++) {
        const runner = this.runners[j];
        runner.y = currentY;
        runner.stepsSinceNode++;
        if (runner.mergeImmunity > 0) runner.mergeImmunity--;

        const distToBoss = this.bossY - runner.y;
        const horizontalDist = Math.abs(this.bossX - runner.x);

        // Movement logic
        const convergenceFactor = Math.pow(1.0 - distToBoss / this.height, 4);
        const spreadFactor = 0.7 * (1.0 - distToBoss / this.height);

        let xx = 0;
        const moveRand = this.rand.next();

        if (horizontalDist >= distToBoss) {
          // Strict reachability: must move towards boss
          xx = Math.sign(this.bossX - runner.x);
        } else if (distToBoss < 12) {
          xx = Math.sign(this.bossX - runner.x);
        } else if (moveRand < convergenceFactor) {
          xx = Math.sign(this.bossX - runner.x);
        } else if (moveRand < convergenceFactor + spreadFactor) {
          // Use biasX to influence direction
          if (Math.abs(runner.biasX) > 0.1) {
            xx =
              this.rand.next() < 0.8
                ? Math.sign(runner.biasX)
                : this.rand.nextInt(-1, 1);
          } else {
            xx = this.rand.nextInt(-1, 1);
          }
        } else {
          xx = this.rand.nextInt(-1, 1);
        }

        runner.x = Math.max(0, Math.min(this.width - 1, runner.x + xx));

        // Should we drop a node?
        let droppedNode = null;
        const forceNode = distToBoss === 0;
        const nodeChance = runner.stepsSinceNode / this.nodeDistance - 0.5;

        if (
          forceNode ||
          (runner.stepsSinceNode >= 4 && this.rand.next() < nodeChance)
        ) {
          // Check if a node already exists nearby to merge
          let existingNode = this._findNodeAt(runner.x, runner.y, 1);
          if (!existingNode || runner.parentIds.includes(existingNode.id)) {
            existingNode = this._addNode(runner.x, runner.y);
          }

          for (const pid of runner.parentIds) {
            this._addEdge(pid, existingNode.id);
          }
          runner.parentIds = [existingNode.id];
          runner.stepsSinceNode = 0;
          droppedNode = existingNode;
        }

        nextRunners.push(runner);

        // Split logic
        if (
          nextRunners.length < maxRunners &&
          distToBoss > 12 &&
          this.rand.next() < splitChance &&
          runner.stepsSinceNode < 2
        ) {
          const splitRunner = {
            x: runner.x,
            y: runner.y,
            parentIds: [...runner.parentIds],
            stepsSinceNode: runner.stepsSinceNode,
            mergeImmunity: 20,
            biasX: -runner.biasX || (this.rand.next() < 0.5 ? 1 : -1),
          };
          runner.mergeImmunity = 20; // Parent also gets immunity
          // Give parent a little nudge too if they were neutral
          if (Math.abs(runner.biasX) < 0.1) runner.biasX = -splitRunner.biasX;

          nextRunners.push(splitRunner);
        }
      }

      // Merge runners at the same node
      const mergedRunners = [];
      const nodeOccupancy = new Map();

      for (const r of nextRunners) {
        if (r.mergeImmunity > 0) {
          mergedRunners.push(r);
          continue;
        }

        // If two runners are on the same lastNodeId and haven't moved far, merge them?
        // Actually, let's keep it simple: merge if they are at the same physical location
        const posKey = `${r.x},${r.y}`;
        if (!nodeOccupancy.has(posKey)) {
          nodeOccupancy.set(posKey, r);
          mergedRunners.push(r);
        } else {
          // Merge: survivor inherits parentIds
          const survivor = nodeOccupancy.get(posKey);
          for (const pid of r.parentIds) {
            if (!survivor.parentIds.includes(pid)) {
              survivor.parentIds.push(pid);
            }
          }
        }
      }

      this.runners = mergedRunners;
    }

    // Finalize: Connect all runners to Boss Node
    const bossNode = this._addNode(this.bossX, this.bossY, 'boss');
    for (const runner of this.runners) {
      for (const pid of runner.parentIds) {
        this._addEdge(pid, bossNode.id);
      }
    }

    this.debugLogSkeleton(seed);

    this.populateGrid();

    this.pruneUnreachable();

    this.generatePOIs();

    this.debugLog(seed);
  }

  populateGrid() {
    // 1. Draw paths for each edge
    for (const edge of this.edges) {
      const n1 = this.nodes.find(n => n.id === edge.from);
      const n2 = this.nodes.find(n => n.id === edge.to);
      if (n1 && n2) {
        this._drawWigglePath(n1, n2);
      }
    }
  }

  generatePOIs() {
    const poiDistanceThresholdSq = 2 * 2; // Min distance between POIs
    const placedPois = [];

    const startNode = this.nodes.find(n => n.type === 'start');
    const bossNode = this.nodes.find(n => n.type === 'boss');

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.getNode(x, y);
        if (!cell) continue;

        // 1. Roll for Hidden State (on all traversable cells)
        if (this.rand.next() < 0.25) {
          cell.hidden = true;
        }

        // 2. Handle Start and Boss (Special POIs)
        if (x === startNode.x && y === startNode.y) {
          cell.type = 'start';
          cell.hidden = false;
          placedPois.push({ x, y });
          continue;
        }
        if (x === bossNode.x && y === bossNode.y) {
          cell.type = 'boss';
          cell.hidden = false;
          placedPois.push({ x, y });
          continue;
        }

        // 3. Roll for POI Type
        const distSq = this._getMinDistSqToNode(x, y);
        const proximityBonus = 0.5 / (1 + distSq / 8);
        const baselineChance = 0.1;

        const poiChance = baselineChance + proximityBonus;

        if (this.rand.next() < poiChance) {
          // Check min distance to other POIs
          // const tooClose = placedPois.some(
          //   p =>
          //     Math.pow(p.x - x, 2) + Math.pow(p.y - y, 2) <
          //     poiDistanceThresholdSq,
          // );
          const tooClose = false;
          if (!tooClose) {
            cell.type = this._getRandomPoiType();
            switch (cell.type) {
              case 'virusBattle':
                const reward = weightedRandom(REWARD_OPTIONS);

                const encounterBase = getRandomEncounterBase();
                cell.encounterBaseId = encounterBase.id;

                const zennyPrize =
                  50 +
                  Math.ceil(encounterBase.powerLevel) +
                  Math.ceil(Math.random() * encounterBase.powerLevel * 2);
                cell.reward = reward;
                cell.zennyPrize = zennyPrize;
                break;
              case 'boss': {
                cell.bossBaseId = weightedRandom(getBossOptions(0, 200));
              }
            }
            placedPois.push({ x, y });
          }
        }
      }
    }
  }

  _getMinDistSqToNode(x, y) {
    let minSq = Infinity;
    for (const node of this.nodes) {
      const dsq = Math.pow(node.x - x, 2) + Math.pow(node.y - y, 2);
      if (dsq < minSq) minSq = dsq;
    }
    return minSq;
  }

  _getRandomPoiType() {
    const r = this.rand.next();
    if (r < 0.6) return 'virusBattle';
    if (r < 0.8) return 'shop';
    return 'mystery';
  }

  _drawWigglePath(n1, n2) {
    let curX = n1.x;
    let curY = n1.y;
    const targetX = n2.x;
    const targetY = n2.y;

    const deltaY = Math.abs(targetY - n1.y);
    if (deltaY === 0) return;

    for (let y = 1; y <= deltaY; y++) {
      const stepY = n1.y + y;
      const remainingY = deltaY - y;

      let xx = 0;
      const horizontalDist = targetX - curX;

      if (Math.abs(horizontalDist) >= remainingY) {
        xx = Math.sign(horizontalDist);
      } else {
        const r = this.rand.next();
        if (r < 0.3) xx = Math.sign(horizontalDist);
        else if (r < 0.6) xx = this.rand.nextInt(-1, 1);
      }

      curX += xx;
      curY = stepY;

      const thickness = this._seededWeightedRandom(THICKNESS_OPTIONS);
      const offset = Math.floor(thickness / 2);

      for (let tx = -offset; tx < -offset + thickness; tx++) {
        const rx = Math.max(0, Math.min(this.width - 1, curX + tx));
        const ry = Math.max(0, Math.min(this.height - 1, curY));

        if (!this.grid[ry][rx]) {
          this.grid[ry][rx] = { type: 'open', hidden: false, x: rx, y: ry };
        }
      }
    }
  }

  pruneUnreachable() {
    // Top-down: remove cells with no parent above
    for (let i = 0; i < this.width; i++) {
      if (i === this.startX) {
        this.grid[0][i] = { type: 'open', hidden: false, x: i, y: 0 };
      } else {
        this.grid[0][i] = null;
      }
    }

    for (let y = 1; y < this.height; y++) {
      outer: for (let x = 0; x < this.width; x++) {
        if (this.grid[y][x]) {
          for (let px = x - 1; px <= x + 1; px++) {
            if (this.grid[y - 1][px]) continue outer;
          }
          this.grid[y][x] = null;
        }
      }
    }

    // Bottom-up: remove dead-end cells with no children below
    for (let y = this.height - 2; y >= 0; y--) {
      for (let x = 0; x < this.width; x++) {
        if (!this.grid[y][x]) continue;

        let hasChild = false;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < this.width && this.grid[y + 1][nx]) {
            hasChild = true;
            break;
          }
        }

        if (!hasChild) {
          this.grid[y][x] = null;
        }
      }
    }
  }

  _addNode(x, y, type = 'open') {
    const id = this.nodeCounter++;
    const node = { id, x, y, type };
    this.nodes.push(node);
    return node;
  }

  _findNodeAt(x, y, radius = 0) {
    return this.nodes.find(
      n => Math.abs(n.x - x) <= radius && Math.abs(n.y - y) <= radius,
    );
  }

  getRow(y) {
    return this.grid[y];
  }

  getNode(x, y) {
    if (y < 0 || y >= this.height || x < 0 || x >= this.width) return null;
    return this.grid[y][x];
  }

  _seededWeightedRandom(options) {
    const total = options.reduce((sum, o) => sum + o.weight, 0);
    let roll = this.rand.next() * total;
    for (const option of options) {
      roll -= option.weight;
      if (roll < 0) return option.value;
    }
    return options[options.length - 1].value;
  }

  _addEdge(from, to) {
    if (from === to) return;
    if (
      this.edges.some(
        e =>
          (e.from === from && e.to === to) || (e.from === to && e.to === from),
      )
    )
      return;
    this.edges.push({ from, to });
  }

  debugLog(seed) {
    if (typeof document === 'undefined') {
      console.log(
        `Map Generated (Seed: ${seed}) - Nodes: ${this.nodes.length}, Edges: ${this.edges.length}`,
      );
      return;
    }

    const debugImg = this.debugDraw();
    const cellSize = 8;
    console.log(
      `%cMap V2 Visual (Seed: ${seed})`,
      'font-weight: bold; font-size: 14px; color: #fff; background: #4a148c; padding: 4px 8px; border-radius: 4px;',
    );
    console.log(
      '%c ',
      `font-size: 1px; padding: ${(this.height * cellSize) / 2}px ${(this.width * cellSize) / 2}px; background: url(${debugImg}) no-repeat; background-size: contain; line-height: ${this.height * cellSize}px;`,
    );
  }

  debugLogSkeleton(seed) {
    if (typeof document === 'undefined') return;

    const debugImg = this.debugDrawSkeleton();
    const cellSize = 8;
    console.log(
      `%cMap V2 Skeleton Overlay (Seed: ${seed})`,
      'font-weight: bold; font-size: 14px; color: #fff; background: #1a237e; padding: 4px 8px; border-radius: 4px;',
    );
    console.log(
      '%c ',
      `font-size: 1px; padding: ${(this.height * cellSize) / 2}px ${(this.width * cellSize) / 2}px; background: url(${debugImg}) no-repeat; background-size: contain; line-height: ${this.height * cellSize}px;`,
    );
  }

  debugDrawSkeleton() {
    if (typeof document === 'undefined') return null;

    const cellSize = 8;
    const canvas = document.createElement('canvas');
    canvas.width = this.width * cellSize;
    canvas.height = this.height * cellSize;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid (very subtle)
    ctx.strokeStyle = '#0a0a1a';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= this.width; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i <= this.height; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw Edges
    ctx.strokeStyle = '#3d5afe';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const edge of this.edges) {
      const n1 = this.nodes.find(n => n.id === edge.from);
      const n2 = this.nodes.find(n => n.id === edge.to);
      if (n1 && n2) {
        ctx.beginPath();
        ctx.moveTo(
          n1.x * cellSize + cellSize / 2,
          n1.y * cellSize + cellSize / 2,
        );
        ctx.lineTo(
          n2.x * cellSize + cellSize / 2,
          n2.y * cellSize + cellSize / 2,
        );
        ctx.stroke();

        // Add a slight glow
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.globalAlpha = 1.0;
        ctx.lineWidth = 1.5;
      }
    }

    // Draw Nodes
    for (const node of this.nodes) {
      if (node.type === 'start') ctx.fillStyle = '#00E676';
      else if (node.type === 'boss') ctx.fillStyle = '#FF5252';
      else ctx.fillStyle = '#ffffff';

      ctx.beginPath();
      ctx.arc(
        node.x * cellSize + cellSize / 2,
        node.y * cellSize + cellSize / 2,
        3,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      // Outer ring
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(
        node.x * cellSize + cellSize / 2,
        node.y * cellSize + cellSize / 2,
        5,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }

    return canvas.toDataURL();
  }

  debugDraw() {
    if (typeof document === 'undefined') return null;

    const cellSize = 8;
    const canvas = document.createElement('canvas');
    canvas.width = this.width * cellSize;
    canvas.height = this.height * cellSize;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid (very subtle)
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= this.width; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i <= this.height; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw Grid Cells (The "Real Map")
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.grid[y][x];
        if (!cell) continue;

        if (cell.type === 'start')
          ctx.fillStyle = '#00E676'; // Neon Green
        else if (cell.type === 'boss')
          ctx.fillStyle = '#FF5252'; // Neon Red
        else if (cell.type === 'virusBattle')
          ctx.fillStyle = '#FF7043'; // Orange-ish
        else if (cell.type === 'shop')
          ctx.fillStyle = '#FFD700'; // Gold
        else if (cell.type === 'mystery')
          ctx.fillStyle = '#BA68C8'; // Purple
        else ctx.fillStyle = '#2c2c2c'; // Open path

        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);

        if (cell.hidden) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
          ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
          // Add a tiny white dot for hidden items to see them in debug
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.fillRect(x * cellSize + 3, y * cellSize + 3, 2, 2);
        }
      }
    }

    // Draw Nodes (Very faint on top)
    for (const node of this.nodes) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.arc(
        node.x * cellSize + cellSize / 2,
        node.y * cellSize + cellSize / 2,
        2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    return canvas.toDataURL();
  }
}
