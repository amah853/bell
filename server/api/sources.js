const express = require('express')
const router = express.Router()
const data = require('../data')
const deployedSchoolIDs = require('../school-ids.json')
const createSourceDirectoryCache = require('../source-directory-cache')

/**
 * Get the names of the supported schools
 * @return {Array<string>} short names (IDs) of schools
 */
const dataDirectories = async () => {
  return deployedSchoolIDs
}

const getSources = createSourceDirectoryCache({ loadIDs: dataDirectories, loadMeta: id => data.getMeta(id) })

router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store')
  try {
    res.json(await getSources())
  } catch (e) {
    res.status(503).json({ error: 'School directory is temporarily unavailable' })
  }
})

router.get('/names', async (req, res) => {
  res.json(await dataDirectories())
})

module.exports = router
