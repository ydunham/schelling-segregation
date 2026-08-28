export type LastEdited = 'red' | 'blue';

function clampInteger(value: number, min: number, max: number): number {
  const rounded = Number.isFinite(value) ? Math.round(value) : min;
  return Math.max(min, Math.min(max, rounded));
}

export function applyCountConstraint(nRed: number, nBlue: number, lastEdited: LastEdited): {
  nRed: number;
  nBlue: number;
} {
  if (lastEdited === 'red') {
    const red = clampInteger(nRed, 0, 10000);
    const blueMin = Math.max(0, 3000 - red);
    const blueMax = 10000 - red;
    const blue = clampInteger(nBlue, blueMin, blueMax);
    return { nRed: red, nBlue: blue };
  }

  const blue = clampInteger(nBlue, 0, 10000);
  const redMin = Math.max(0, 3000 - blue);
  const redMax = 10000 - blue;
  const red = clampInteger(nRed, redMin, redMax);
  return { nRed: red, nBlue: blue };
}

export function clampThresholdPercent(value: number): number {
  return clampInteger(value, 0, 100);
}

export function clampSpeed(value: number): number {
  return clampInteger(value, 1, 60);
}

export function clampMaxSteps(value: number): number {
  return clampInteger(value, 1, 100000);
}

export function percentToFraction(percent: number): number {
  return clampThresholdPercent(percent) / 100;
}
