import Prando from 'prando';

export default class RogueMap {
  constructor() {}

  generate(seed) {
    this.rand = new Prando(seed);

    this.width = 50;
    this.height = 60;

    this.map = [];

    for (let y = 0; y < this.height; y++) {
      this.map[y] = [];
    }

    this.processedNodes = new Set();

    this.startX = Math.floor(this.width / 2);
    this.startY = 0;

    this.runners = [];
    const initialRunners = 3; // Start with few, split many
    for (let i = 0; i < initialRunners; i++) {
      this.runners.push({
        x: this.startX,
        y: this.startY,
        bias: i / initialRunners,
        mergeImmunity: 0,
        stepsSinceLastPOI: 0,
      });
    }

    // Mark initial starting points
    for (const runner of this.runners) {
      this._markNode(runner);
    }

    const maxRunners = 20;
    const maxSplitChance = 0.05; // Further reduced from 0.3
    const mergeGracePeriod = 10;
    const immunityDuration = 5; // Steps of immunity after splitting
    this.bossX = this.startX + this.rand.nextInt(-5, 5);
    this.bossY = this.height - 1;

    for (let y = 0; y < this.height - 1; y++) {
      const nextRunners = [];
      const midY = this.height / 2;

      // 1. Move and potentially split runners
      for (let j = 0; j < this.runners.length; j++) {
        const runner = this.runners[j];
        runner.y = y + 1;
        if (runner.mergeImmunity > 0) runner.mergeImmunity--;

        const distToBoss = this.bossY - runner.y;
        const horizontalDist = Math.abs(this.bossX - runner.x);
        const convergenceFactor = Math.pow(1.0 - distToBoss / this.height, 2);

        // Spread factor: peaks at the middle of the map height
        const spreadFactor = 1.0 - Math.abs((runner.y - midY) / midY);

        let xx = 0;
        const moveRand = this.rand.next();

        if (distToBoss < 20 || horizontalDist >= distToBoss - 1) {
          // Constant convergence in the final stretch or when at risk of missing the boss
          xx = Math.sign(this.bossX - runner.x);
        } else if (moveRand < convergenceFactor) {
          // Aggressive convergence near the end
          xx = Math.sign(this.bossX - runner.x);
        } else if (moveRand < convergenceFactor + spreadFactor * 0.8) {
          // Bias to move "wide" (away from center) when in the middle of the map
          const side = runner.x < this.width / 2 ? -1 : 1;
          // Introduce randomness to prevent total synchronization
          xx = this.rand.next() < 0.7 ? side : this.rand.nextInt(-1, 1);
        } else {
          // Random wiggle
          xx = this.rand.nextInt(-1, 1);
        }

        runner.x = Math.max(0, Math.min(this.width - 1, runner.x + xx));
        this._markNode(runner);

        nextRunners.push(runner);

        // 2. Chance to split (diverge)
        // Split chance follows a bell curve: low at start, high at middle, low at end
        const splitFactor = 1.0 - Math.abs((y - midY) / midY);
        let currentSplitChance = maxSplitChance * Math.pow(splitFactor, 1.2); // Fatter curve than power 2

        if (
          nextRunners.length < maxRunners &&
          distToBoss >= 20 &&
          horizontalDist < distToBoss - 5 &&
          this.rand.next() < currentSplitChance
        ) {
          // Split: Push the two runners slightly apart immediately
          // to prevent them from merging back together in the very next step.
          const originalX = runner.x;
          runner.x = Math.max(0, originalX - 1);

          const splitRunner = {
            x: Math.min(this.width - 1, originalX + 1),
            y: runner.y,
            bias: this.rand.next(),
            mergeImmunity: immunityDuration,
            stepsSinceLastPOI: runner.stepsSinceLastPOI,
          };
          nextRunners.push(splitRunner);

          // The parent runner also gets immunity to avoid merging with its child
          runner.mergeImmunity = immunityDuration;

          // Mark both new positions
          this._markNode(runner);
          this._markNode(splitRunner);
        }
      }

      // 3. Merge runners at the same position (collide)
      // Skip merging during the grace period to allow paths to diverge from the start
      let mergedRunners = nextRunners;
      if (y > mergeGracePeriod) {
        mergedRunners = [];
        const seenPositions = new Set();

        for (const r of nextRunners) {
          const posKey = `${r.x},${r.y}`;
          // Keep the runner if it's immune OR if the position hasn't been seen yet
          if (r.mergeImmunity > 0 || !seenPositions.has(posKey)) {
            seenPositions.add(posKey);
            mergedRunners.push(r);
          }
        }
      }

      this.runners = mergedRunners;
    }

    // Simple log of the map
    let mapDisplay = '';
    for (let y = 0; y < this.height; y++) {
      let row = '';
      for (let x = 0; x < this.width; x++) {
        if (this.map[y][x] === 'poi') row += 'P';
        else if (this.map[y][x] === 'open') row += '█';
        else row += '.';
      }
      mapDisplay += row + '\n';
    }
    console.log(`Map Generated (Seed: ${seed})\n` + mapDisplay);

    this.debugLog(seed);
  }

  debugLog(seed) {
    if (typeof document === 'undefined') return;

    const debugImg = this.debugDraw();
    const cellSize = 8;
    console.log(
      `%cMap Visual (Seed: ${seed})`,
      'font-weight: bold; font-size: 14px; color: #fff; background: #333; padding: 4px 8px; border-radius: 4px;',
    );
    console.log(
      '%c ',
      `font-size: 1px; padding: ${(this.height * cellSize) / 2}px ${(this.width * cellSize) / 2}px; background: url(${debugImg}) no-repeat; background-size: contain; line-height: ${this.height * cellSize}px;`,
    );
  }

  debugDraw() {
    if (typeof document === 'undefined') return null;

    const cellSize = 8;
    const canvas = document.createElement('canvas');
    canvas.width = this.width * cellSize;
    canvas.height = this.height * cellSize;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#121212';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines (subtle)
    ctx.strokeStyle = '#1e1e1e';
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

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.map[y][x];
        if (!cell) continue;

        if (cell === 'poi') {
          ctx.fillStyle = '#FFD700'; // Gold
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#FFD700';
        } else if (cell === 'open') {
          ctx.fillStyle = '#4FC3F7'; // Light Blue
          ctx.shadowBlur = 0;
        }

        ctx.fillRect(
          x * cellSize + 1,
          y * cellSize + 1,
          cellSize - 2,
          cellSize - 2,
        );
        ctx.shadowBlur = 0;
      }
    }

    // Highlight Start and End
    ctx.fillStyle = '#00E676'; // Neon Green for start
    ctx.fillRect(
      this.startX * cellSize,
      (this.startY || 0) * cellSize,
      cellSize,
      cellSize,
    );

    ctx.fillStyle = '#FF5252'; // Neon Red for end (boss)
    ctx.fillRect(
      this.bossX * cellSize,
      this.bossY * cellSize,
      cellSize,
      cellSize,
    );

    return canvas.toDataURL();
  }

  _markNode(runner) {
    const { x, y } = runner;
    const key = `${x},${y}`;

    if (this.processedNodes.has(key)) {
      // Sync runner state with existing map node
      if (this.map[y][x] === 'poi') {
        runner.stepsSinceLastPOI = 0;
      } else {
        runner.stepsSinceLastPOI++;
      }
      return;
    }

    this.processedNodes.add(key);

    const minDistance = 2;
    const baseChance = 0.05;
    let chance = 0;

    if (runner.stepsSinceLastPOI >= minDistance) {
      // Rapidly increasing chance after minDistance
      chance = baseChance + (runner.stepsSinceLastPOI - minDistance) * 0.15;
    }

    if (this.rand.next() < chance) {
      this.map[y][x] = 'poi';
      runner.stepsSinceLastPOI = 0;
    } else {
      this.map[y][x] = 'open';
      runner.stepsSinceLastPOI++;
    }
  }
}
