const { test } = require('node:test')
const assert = require('node:assert/strict')
const createCache = require('../server/source-directory-cache')

test('coalesces concurrent directory requests and reuses the result', async () => {
  let calls = 0
  let active = 0
  let maximum = 0
  let clock = 0
  const load = createCache({
    loadIDs: async () => ['one', 'two', '_private', 'three'],
    loadMeta: async id => {
      calls++
      active++
      maximum = Math.max(maximum, active)
      await new Promise(resolve => setTimeout(resolve, 2))
      active--
      return { name: id }
    },
    ttlMs: 100,
    concurrency: 2,
    now: () => clock
  })
  const [a, b] = await Promise.all([load(), load()])
  assert.equal(a.length, 3)
  assert.deepEqual(a, b)
  assert.equal(calls, 3)
  assert.equal(maximum, 2)
  await load()
  assert.equal(calls, 3)
  clock = 101
  await load()
  assert.equal(calls, 6)
})

test('returns the last good directory when every upstream fetch fails', async () => {
  let failure = false
  let clock = 0
  const load = createCache({
    loadIDs: async () => ['one'],
    loadMeta: async () => { if (failure) throw Error('unavailable'); return { name: 'One' } },
    ttlMs: 1,
    now: () => clock
  })
  assert.equal((await load()).length, 1)
  failure = true
  clock = 2
  assert.equal((await load()).length, 1)
})
