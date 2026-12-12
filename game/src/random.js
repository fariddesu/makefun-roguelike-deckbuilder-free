// Seeded deterministic PRNG (Mulberry32) so runs and staged screenshots are 100% reproducible.

export function createRng(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;

  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(min, max) {
    return min + Math.floor(next() * (max - min + 1));
  }

  function pick(items) {
    if (!items.length) return null;
    return items[Math.floor(next() * items.length)];
  }

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function sampleUnique(items, count) {
    return shuffle(items).slice(0, Math.min(count, items.length));
  }

  return { next, int, pick, shuffle, sampleUnique };
}
