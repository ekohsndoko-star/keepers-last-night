// A tiny seeded random generator, so one seed always paints the same night:
// the same stars, the same wood grain, the same rain. The game takes its
// seed from ?seed= (default 1) and the screenshot scenes reuse it, which is
// why a staged shot always renders the same frame.
export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Pick an element of an array with a seeded generator.
export function pick(rand, list) {
  return list[Math.floor(rand() * list.length)];
}

// A stable integer in [min, max] from a seeded generator.
export function range(rand, min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}
