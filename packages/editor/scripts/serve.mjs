// npm run demo (from the repository root): serves the repository so the demo can load the build next to it.
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('../../..', import.meta.url)))
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const port = Number(process.env.PORT) || 5341
createServer((request, response) => {
  let file = normalize(join(root, decodeURIComponent(new URL(request.url, 'http://x').pathname)))
  if (!file.startsWith(root)) { response.writeHead(403).end(); return }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) { response.writeHead(404).end('Not found'); return }
  response.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' })
  createReadStream(file).pipe(response)
}).listen(port, '127.0.0.1', () => console.log(`The demo: http://localhost:${port}/packages/editor/demo/`))
