import { RNG } from './rng';
import {
  Cell,
  GRID_CELLS,
  GRID_HEIGHT,
  GRID_WIDTH,
  Grid,
  SimParams,
  SimState,
  StoppedReason
} from './types';

const NEIGHBOR_DELTAS: ReadonlyArray<[number, number]> = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1]
];

type NeighborCache = {
  starts: Uint32Array;
  indices: Uint16Array;
};

const neighborCache = buildNeighborCache();

export type MetricsResult = {
  happyPct: number;
  meanSimilarPct: number;
  movers: Uint32Array;
};

export type StepResult = {
  grid: Grid;
  happyPct: number;
  meanSimilarPct: number;
  movedCount: number;
};

function buildNeighborCache(): NeighborCache {
  const counts = new Uint8Array(GRID_CELLS);
  for (let index = 0; index < GRID_CELLS; index += 1) {
    const row = Math.floor(index / GRID_WIDTH);
    const col = index % GRID_WIDTH;
    let count = 0;
    for (const [dr, dc] of NEIGHBOR_DELTAS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < GRID_HEIGHT && nc >= 0 && nc < GRID_WIDTH) {
        count += 1;
      }
    }
    counts[index] = count;
  }

  const starts = new Uint32Array(GRID_CELLS + 1);
  for (let index = 0; index < GRID_CELLS; index += 1) {
    starts[index + 1] = starts[index] + counts[index];
  }

  const indices = new Uint16Array(starts[GRID_CELLS]);
  for (let index = 0; index < GRID_CELLS; index += 1) {
    const row = Math.floor(index / GRID_WIDTH);
    const col = index % GRID_WIDTH;
    let ptr = starts[index];
    for (const [dr, dc] of NEIGHBOR_DELTAS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < GRID_HEIGHT && nc >= 0 && nc < GRID_WIDTH) {
        indices[ptr] = nr * GRID_WIDTH + nc;
        ptr += 1;
      }
    }
  }

  return { starts, indices };
}

export function initializeGrid(params: SimParams, rng: RNG): Grid {
  const grid = new Uint8Array(GRID_CELLS);
  const positions = new Uint32Array(GRID_CELLS);
  for (let i = 0; i < GRID_CELLS; i += 1) {
    positions[i] = i;
  }

  rng.shuffleInPlace(positions);

  for (let i = 0; i < params.nRed; i += 1) {
    grid[positions[i]] = Cell.Red;
  }

  for (let i = params.nRed; i < params.nRed + params.nBlue; i += 1) {
    grid[positions[i]] = Cell.Blue;
  }

  return grid;
}

export function computeMetrics(grid: Grid, params: SimParams): MetricsResult {
  const moversBuffer = new Uint32Array(GRID_CELLS);

  let agentCount = 0;
  let happyCount = 0;
  let sumSimilar = 0;
  let moverCount = 0;

  for (let index = 0; index < GRID_CELLS; index += 1) {
    const cell = grid[index];
    if (cell === Cell.Empty) {
      continue;
    }

    agentCount += 1;
    const threshold = cell === Cell.Red ? params.thresholdRed : params.thresholdBlue;

    let sameNeighbors = 0;
    let occupiedNeighbors = 0;

    const start = neighborCache.starts[index];
    const end = neighborCache.starts[index + 1];
    for (let ptr = start; ptr < end; ptr += 1) {
      const neighborCell = grid[neighborCache.indices[ptr]];
      if (neighborCell === Cell.Empty) {
        continue;
      }

      occupiedNeighbors += 1;
      if (neighborCell === cell) {
        sameNeighbors += 1;
      }
    }

    const similar = occupiedNeighbors === 0 ? 1 : sameNeighbors / occupiedNeighbors;
    sumSimilar += similar;

    if (similar >= threshold) {
      happyCount += 1;
    } else {
      moversBuffer[moverCount] = index;
      moverCount += 1;
    }
  }

  if (agentCount === 0) {
    return {
      happyPct: 100,
      meanSimilarPct: 100,
      movers: new Uint32Array(0)
    };
  }

  return {
    happyPct: (happyCount / agentCount) * 100,
    meanSimilarPct: (sumSimilar / agentCount) * 100,
    movers: moversBuffer.subarray(0, moverCount)
  };
}

function collectEmptyCells(grid: Grid): Uint32Array {
  let emptyCount = 0;
  for (let i = 0; i < GRID_CELLS; i += 1) {
    if (grid[i] === Cell.Empty) {
      emptyCount += 1;
    }
  }

  const empties = new Uint32Array(emptyCount);
  let ptr = 0;
  for (let i = 0; i < GRID_CELLS; i += 1) {
    if (grid[i] === Cell.Empty) {
      empties[ptr] = i;
      ptr += 1;
    }
  }
  return empties;
}

export function stepSimulation(grid: Grid, params: SimParams, rng: RNG): StepResult {
  const beforeMoveMetrics = computeMetrics(grid, params);
  const unhappyCount = beforeMoveMetrics.movers.length;

  if (unhappyCount === 0) {
    return {
      grid,
      happyPct: beforeMoveMetrics.happyPct,
      meanSimilarPct: beforeMoveMetrics.meanSimilarPct,
      movedCount: 0
    };
  }

  const empties = collectEmptyCells(grid);
  const moveCount = Math.min(unhappyCount, empties.length);
  const selectedMovers = beforeMoveMetrics.movers.slice();
  rng.shuffleInPlace(selectedMovers);

  for (let i = 0; i < moveCount; i += 1) {
    const swapIndex = i + rng.int(empties.length - i);
    const tmp = empties[i];
    empties[i] = empties[swapIndex];
    empties[swapIndex] = tmp;

    const from = selectedMovers[i];
    const to = empties[i];
    const agent = grid[from];

    grid[to] = agent;
    grid[from] = Cell.Empty;
  }

  const afterMoveMetrics = computeMetrics(grid, params);

  return {
    grid,
    happyPct: afterMoveMetrics.happyPct,
    meanSimilarPct: afterMoveMetrics.meanSimilarPct,
    movedCount: unhappyCount
  };
}

export function initializeState(params: SimParams, rng: RNG): SimState {
  const grid = initializeGrid(params, rng);
  const metrics = computeMetrics(grid, params);

  return {
    grid,
    step: 0,
    running: false,
    stoppedReason: 'none',
    history: {
      steps: [0],
      happy: [metrics.happyPct],
      similar: [metrics.meanSimilarPct]
    }
  };
}

export function runOneTick(state: SimState, params: SimParams, rng: RNG): SimState {
  if (state.stoppedReason !== 'none') {
    return { ...state, running: false };
  }

  if (state.step >= params.maxSteps) {
    return { ...state, running: false, stoppedReason: 'maxSteps' };
  }

  const stepResult = stepSimulation(state.grid, params, rng);
  const nextStep = state.step + 1;

  let stoppedReason: StoppedReason = 'none';
  if (stepResult.movedCount === 0) {
    stoppedReason = 'converged';
  } else if (nextStep >= params.maxSteps) {
    stoppedReason = 'maxSteps';
  }

  return {
    ...state,
    step: nextStep,
    running: stoppedReason === 'none' ? state.running : false,
    stoppedReason,
    history: {
      steps: [...state.history.steps, nextStep],
      happy: [...state.history.happy, stepResult.happyPct],
      similar: [...state.history.similar, stepResult.meanSimilarPct]
    }
  };
}
