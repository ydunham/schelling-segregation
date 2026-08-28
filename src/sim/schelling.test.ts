import { describe, expect, it } from 'vitest';
import { SeededRNG } from './rng';
import { computeMetrics, initializeGrid, initializeState, runOneTick, stepSimulation } from './schelling';
import { Cell, GRID_CELLS, SimParams, SimState } from './types';

function checksum(grid: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < grid.length; i += 1) {
    sum = (sum + (i + 1) * grid[i]) >>> 0;
  }
  return sum;
}

function makeBaseParams(overrides: Partial<SimParams> = {}): SimParams {
  return {
    nRed: 3000,
    nBlue: 3000,
    thresholdRed: 0.25,
    thresholdBlue: 0.25,
    maxSteps: 2000,
    seed: 'test-seed',
    ...overrides
  };
}

function makeTwoAgentOppositeState(maxSteps: number): { state: SimState; params: SimParams; rng: SeededRNG } {
  const grid = new Uint8Array(GRID_CELLS);
  const redIndex = 50 * 100 + 50;
  const blueIndex = 50 * 100 + 51;

  grid[redIndex] = Cell.Red;
  grid[blueIndex] = Cell.Blue;

  const params = makeBaseParams({
    nRed: 1,
    nBlue: 1,
    thresholdRed: 1,
    thresholdBlue: 1,
    maxSteps
  });

  const metrics = computeMetrics(grid, params);
  const state: SimState = {
    grid,
    step: 0,
    running: true,
    stoppedReason: 'none',
    history: {
      steps: [0],
      happy: [metrics.happyPct],
      similar: [metrics.meanSimilarPct]
    }
  };

  return { state, params, rng: new SeededRNG('sync-test') };
}

describe('schelling simulation', () => {
  it('is deterministic for identical seed and params (initial grid + history)', () => {
    const params = makeBaseParams({ seed: 'deterministic-1', maxSteps: 50 });

    const gridA = initializeGrid(params, new SeededRNG(params.seed));
    const gridB = initializeGrid(params, new SeededRNG(params.seed));
    expect(checksum(gridA)).toBe(checksum(gridB));

    const rngA = new SeededRNG(params.seed);
    const rngB = new SeededRNG(params.seed);
    let stateA = initializeState(params, rngA);
    let stateB = initializeState(params, rngB);

    for (let i = 0; i < 20; i += 1) {
      stateA = runOneTick({ ...stateA, running: true }, params, rngA);
      stateB = runOneTick({ ...stateB, running: true }, params, rngB);
    }

    expect(stateA.history.steps).toEqual(stateB.history.steps);
    expect(stateA.history.happy).toEqual(stateB.history.happy);
    expect(stateA.history.similar).toEqual(stateB.history.similar);
  });

  it('stops with converged reason when no movers remain', () => {
    const params = makeBaseParams({
      nRed: 3000,
      nBlue: 0,
      thresholdRed: 1,
      thresholdBlue: 1,
      seed: 'all-red',
      maxSteps: 2000
    });

    const rng = new SeededRNG(params.seed);
    const state = initializeState(params, rng);
    const next = runOneTick({ ...state, running: true }, params, rng);

    expect(next.stoppedReason).toBe('converged');
    expect(next.running).toBe(false);
  });

  it('stops with maxSteps reason when step limit is reached first', () => {
    const { state, params, rng } = makeTwoAgentOppositeState(1);
    const next = runOneTick(state, params, rng);

    expect(next.step).toBe(1);
    expect(next.stoppedReason).toBe('maxSteps');
    expect(next.running).toBe(false);
  });

  it('has 100% happy and 100% mean similarity for single-color populations', () => {
    const params = makeBaseParams({
      nRed: 3000,
      nBlue: 0,
      thresholdRed: 1,
      thresholdBlue: 1,
      seed: 'single-color'
    });

    const grid = initializeGrid(params, new SeededRNG(params.seed));
    const metrics = computeMetrics(grid, params);

    expect(metrics.happyPct).toBe(100);
    expect(metrics.meanSimilarPct).toBe(100);
  });

  it('uses synchronous movement decisions from the pre-move snapshot', () => {
    const { state, params, rng } = makeTwoAgentOppositeState(10);
    const result = stepSimulation(state.grid, params, rng);

    expect(result.movedCount).toBe(2);
  });
});
