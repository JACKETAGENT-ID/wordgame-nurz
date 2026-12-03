// Deterministic randomness for Tidewords: one small seeded generator, so a
// screenshot scene (or a replay) always deals the same letters.

/** mulberry32: a tiny fast seeded PRNG with a full 32-bit period. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Turn a short string into a 32-bit seed (FNV-1a), so '?seed=tide' is stable. */
export function seedFromString(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Pick one key from a weight table using `rand` (a function returning [0,1)). */
export function weightedPick(weights, rand) {
  let total = 0;
  for (const key of Object.keys(weights)) total += weights[key];
  let roll = rand() * total;
  for (const key of Object.keys(weights)) {
    roll -= weights[key];
    if (roll <= 0) return key;
  }
  return Object.keys(weights)[0];
}

/** Fisher-Yates shuffle of a copy, driven by `rand`. */
export function shuffled(list, rand) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
