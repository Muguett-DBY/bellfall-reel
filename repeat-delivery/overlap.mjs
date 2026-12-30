// Small in-memory control for overlapping requests. Run with: node overlap.mjs
// No provider calls, HTTP services, accounts or persistent storage.
import assert from 'node:assert/strict';

const outcome = (status, result) => ({ status, result });

export function groupWrites(db) {
  const inFlight = new Map();
  async function stage(item) {
    const token = item.key + ':' + item.intent;
    const started = inFlight.get(token);
    if (started) {
      const result = await started;
      return result.status === 201 ? outcome(200, 'duplicate') : result;
    }
    const next = db.stage(item);
    inFlight.set(token, next);
    try { return await next; }
    finally { inFlight.delete(token); }
  }
  return { stage };
}

const example = { key: 'r-04', intent: 'Workshop' };
let writes = 0;
let ready;
const latch = new Promise(resolve => { ready = resolve; });
const arrivals = groupWrites({ async stage(item) {
  writes++;
  await latch;
  return item.intent === 'Workshop' ? outcome(201, 'staged') : outcome(409, 'conflict');
}});
const batch = Array.from({length:12}, () => arrivals.stage(example));
const conflict = arrivals.stage({ ...example, intent:'Consulting' });
assert.equal(writes, 2);
ready();
assert.equal((await conflict).status, 409);
const all = await Promise.all(batch);
assert.equal(all.filter(x => x.status === 201).length, 1);
assert.equal(all.filter(x => x.status === 200).length, 11);

// If storage fails, every waiter must see that failure. A later retry gets
// a fresh call to storage, even though the application key is unchanged.
let attempts = 0;
const failing = groupWrites({ async stage() {
  if (++attempts === 1) throw Error('synthetic failure');
  return outcome(201, 'staged');
}});
const settled = await Promise.allSettled(
  Array.from({ length: 12 }, () => failing.stage(example))
);
assert(settled.every(x => x.status === 'rejected' && x.reason.message === 'synthetic failure'));
assert.equal(attempts, 1);
assert.equal((await failing.stage(example)).status, 201);
assert.equal(attempts, 2);
console.log('One accepted, eleven retries, one separate choice conflict. Shared failure cleared.');
