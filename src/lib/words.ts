/**
 * Small deterministic random number generator (mulberry32).
 * The same seed always gives the same sequence, so the server-rendered
 * HTML and the browser show the same words (no hydration mismatch), and
 * tests can check exact output.
 */
export function seededRandom(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Picks `count` words from `list` in a random order decided by `seed`. Words may repeat. */
export function pickWords(list: readonly string[], count: number, seed: number): string[] {
  if (list.length === 0 || count <= 0) return [];
  const random = seededRandom(seed);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    let word = list[Math.floor(random() * list.length)] as string;
    // Avoid the same word twice in a row; it reads like a typo.
    if (list.length > 1 && word === out[out.length - 1]) {
      word = list[(list.indexOf(word) + 1) % list.length] as string;
    }
    out.push(word);
  }
  return out;
}
