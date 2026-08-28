import { describe, expect, it } from 'vitest';
import { applyCountConstraint } from './params';

describe('applyCountConstraint', () => {
  it('clamps blue to keep red+blue <= 10000 when red is edited', () => {
    const result = applyCountConstraint(9000, 2000, 'red');
    expect(result).toEqual({ nRed: 9000, nBlue: 1000 });
  });

  it('enforces minimum occupancy >= 3000 via the non-edited color', () => {
    const result = applyCountConstraint(100, 100, 'red');
    expect(result).toEqual({ nRed: 100, nBlue: 2900 });
  });
});
