// Coalesce concurrent directory refreshes and bound upstream fetches. The
// full directory contains many schools and is expensive to rebuild per user.
function createSourceDirectoryCache ({ loadIDs, loadMeta, ttlMs = 300000, concurrency = 20, now = Date.now }) {
  let cached = null
  let expiresAt = 0
  let inFlight = null

  async function refresh () {
    const ids = (await loadIDs()).filter(id => !id.startsWith('_'))
    const results = new Array(ids.length)
    let next = 0
    await Promise.all(Array.from({ length: Math.min(ids.length, concurrency) }, async () => {
      while (next < ids.length) {
        const index = next++
        try {
          const source = await loadMeta(ids[index])
          results[index] = { ...source, id: ids[index] }
        } catch (_) {}
      }
    }))
    const schools = results.filter(Boolean)
    if (schools.length > 0) {
      cached = schools
      expiresAt = now() + ttlMs
    }
    return schools.length > 0 ? schools : (cached || schools)
  }

  return async function getSources () {
    if (cached && now() < expiresAt) return cached
    if (!inFlight) inFlight = refresh().finally(() => { inFlight = null })
    return inFlight
  }
}

module.exports = createSourceDirectoryCache
