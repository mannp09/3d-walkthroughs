// The shapes, with nobody in them: the same calls, and every person is folded away to nothing, so only the building shows.
export * from './shapes-all.js';
import { person as P } from './shapes-all.js';
const seen = new Set();
export const person = (...a) => {
  const q = P(...a);
  for (const g of Object.values(q))
    if (!seen.has(g)) {
      seen.add(g);
      g.attributes.position.array.fill(0);
    }
  return q;
};
