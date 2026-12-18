import { createServer } from 'node:http'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { randomBytes, createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { openStore } from './store.js'
import { createHandler } from './handler.js'

const dir = process.env.DATA_DIR || 'data'
const store = openStore(dir)
const token = () => randomBytes(32).toString('hex')
const file = dir + '/admin-password'
if (!process.env.ADMIN_PASSWORD && !existsSync(file)) {
  writeFileSync(file, token().slice(0, 20), { mode: 0o600, flag: 'wx' })
  console.log('Senha de primeiro acesso em ' + file)
}
const password = process.env.ADMIN_PASSWORD || readFileSync(file, 'utf8').trim()
if (password.length < 12) throw Error('Configure ADMIN_PASSWORD com 12 caracteres ou mais.')
const hash = (s) => createHash('sha256').update(s).digest()
const handle = createHandler(store, password)
const assets = new Map()
for (const path of [
  'index.html',
  'admin.html',
  'style.css',
  'flowers.css',
  'shop.js',
  'admin.js',
  'art.js',
  'ui.js',
  'fonts/fraunces-latin-500-normal.woff2',
  'fonts/fraunces-latin-500-italic.woff2',
  'fonts/dm-sans-latin-wght-normal.woff2',
]) {
  const body = readFileSync('public/' + path)
  const type = {
    html: 'text/html; charset=utf-8',
    css: 'text/css',
    js: 'text/javascript',
    woff2: 'font/woff2',
  }[path.split('.').pop()]
  assets.set('/' + path, {
    type,
    body,
    compressed: type.startsWith('text') ? gzipSync(body) : null,
    etag: '"' + hash(body).toString('hex') + '"',
  })
}
const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  )
  const path = req.url.split('?')[0]
  const method = req.method
  const gzip = /\bgzip\b/.test(req.headers['accept-encoding'])
  const asset = assets.get(path === '/' ? '/index.html' : path === '/admin' ? '/admin.html' : path)
  if (asset && ['GET', 'HEAD'].includes(method)) {
    const { type, body, compressed, etag } = asset
    res.writeHead(req.headers['if-none-match'] === etag ? 304 : 200, {
      'Content-Type': type,
      Vary: 'Accept-Encoding',
      ETag: etag,
      'Cache-Control': type === 'font/woff2' ? 'public,max-age=604800' : 'no-cache',
      ...(compressed && gzip ? { 'Content-Encoding': 'gzip' } : {}),
    })
    return res.end(compressed && gzip ? compressed : body)
  }
  return handle(req, res, path)
})
server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () =>
  console.log('Flora na porta', server.address().port),
)
