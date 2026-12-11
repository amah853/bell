// Standalone entry point for the API normally hosted as a Vercel function.
// Bind to loopback so a reverse proxy or tunnel is required for public access.
const app = require('../api')
const port = Number(process.env.PORT || 8791)
const server = app.listen(port, '127.0.0.1', () => {
  console.log(`Bell school API listening on 127.0.0.1:${port}`)
})

function stop () {
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 10000).unref()
}

process.on('SIGTERM', stop)
process.on('SIGINT', stop)
