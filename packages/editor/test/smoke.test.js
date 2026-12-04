// Run after npm run build: the files an app loads are there, and none of Email Love's paid services came along.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const files = dir => readdirSync(dir).flatMap(name => statSync(join(dir, name)).isDirectory() ? files(join(dir, name)) : [join(dir, name)])

test('the build has the editor, its stylesheet and the renderer', () => {
  for (const file of ['index.js', 'style.css', 'THIRD_PARTY_NOTICES.md']) assert.ok(existsSync(join(dist, file)), `${file} is missing`)
  const index = readFileSync(join(dist, 'index.js'), 'utf8')
  for (const name of ['EmailLoveEditor', 'mountEmailLoveEditor', 'loadStarterDesignSystem', 'addComponents']) assert.match(index, new RegExp(`\\b${name}\\b`))
  assert.ok(files(dist).some(file => /renderWorker/.test(file)), 'the renderer worker is missing')
})

test('nothing calls Email Love services (except the optional hosted entry)', () => {
  const text = files(dist).filter(file => /\.(js|css)$/.test(file) && file !== join(dist, 'hosted.js')).map(file => readFileSync(file, 'utf8')).join('\n')
  for (const word of [/liveblocks/i, /\/api\//, /api\.emaillove\.com/, /sendTest|send-test/i, /anthropic|openai/i, /stripe\.com|@stripe/i]) assert.doesNotMatch(text, word)
})

test('the optional hosted entry talks only to Email Love\'s SDK API', () => {
  const hosted = readFileSync(join(dist, 'hosted.js'), 'utf8')
  assert.match(hosted, /https:\/\/app\.emaillove\.com\/api\/sdk\/v1/)
  for (const word of [/liveblocks/i, /api\.emaillove\.com/, /anthropic|openai/i, /stripe\.com|@stripe/i]) assert.doesNotMatch(hosted, word)
  assert.doesNotMatch(readFileSync(join(dist, 'index.js'), 'utf8'), /hosted\.js/, 'the editor never loads the hosted entry')
})
