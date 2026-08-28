export interface RNG {
  next(): number;
  int(maxExclusive: number): number;
  shuffleInPlace<T>(array: T[] | Uint32Array | Uint16Array | Uint8Array): void;
}

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seedState: number): () => number {
  let state = seedState >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class SeededRNG implements RNG {
  private readonly random: () => number;

  constructor(seed: string) {
    const hashed = hashSeed(seed.length > 0 ? seed : 'default-seed');
    this.random = mulberry32(hashed);
  }

  next(): number {
    return this.random();
  }

  int(maxExclusive: number): number {
    if (maxExclusive <= 0) {
      return 0;
    }
    return Math.floor(this.next() * maxExclusive);
  }

  shuffleInPlace<T>(array: T[] | Uint32Array | Uint16Array | Uint8Array): void {
    for (let i = array.length - 1; i > 0; i -= 1) {
      const j = this.int(i + 1);
      const tmp = array[i];
      array[i] = array[j];
      array[j] = tmp;
    }
  }
}

export function generateAutoSeed(): string {
  return `${Date.now()}-${Math.floor(Math.random() * 1_000_000_000)}`;
}
