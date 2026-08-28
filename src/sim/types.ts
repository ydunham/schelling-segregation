export const GRID_WIDTH = 100;
export const GRID_HEIGHT = 100;
export const GRID_CELLS = GRID_WIDTH * GRID_HEIGHT;

export enum Cell {
  Empty = 0,
  Red = 1,
  Blue = 2
}

export type Grid = Uint8Array;

export type StoppedReason = 'none' | 'converged' | 'maxSteps';

export type SimParams = {
  nRed: number;
  nBlue: number;
  thresholdRed: number;
  thresholdBlue: number;
  maxSteps: number;
  seed: string;
};

export type SimHistory = {
  steps: number[];
  happy: number[];
  similar: number[];
};

export type SimState = {
  grid: Grid;
  step: number;
  running: boolean;
  stoppedReason: StoppedReason;
  history: SimHistory;
};
