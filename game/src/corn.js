// Corn cobs: the collectibles. They bob in place, and the turkey picks them up by walking over
// them. Golden corn is worth more and glows.
const REACH = 30;

/** Pick up every cob the turkey is standing on; returns the cobs taken this step. */
export function collectCorn(cobs, turkey) {
  const taken = [];
  if (turkey.hidden) return taken;
  for (let i = 0; i < cobs.length; i += 1) {
    const cob = cobs[i];
    if (cob.taken) continue;
    if (Math.hypot(cob.x - turkey.x, cob.y - turkey.y) < REACH) {
      cob.taken = true;
      taken.push(cob);
    }
  }
  return taken;
}

export function cornLeft(cobs) {
  let count = 0;
  for (let i = 0; i < cobs.length; i += 1) if (!cobs[i].taken) count += 1;
  return count;
}
