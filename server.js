import { createServer } from 'node:http'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { openStore } from './store.js'
import { styles } from './public/art.js'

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
const sessions = new Map()
let attempts = []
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
function valid(p) {
  return (
    typeof p.name === 'string' &&
    p.name.trim() &&
    p.name.length <= 65 &&
    typeof p.description === 'string' &&
    p.description.trim() &&
    p.description.length <= 600 &&
    ['Buquês', 'Arranjos', 'Vasos', 'Presentes'].includes(p.category) &&
    ['', 'Mais vendido', 'Novidade', 'Especial'].includes(p.badge) &&
    Number.isInteger(p.style) &&
    !!styles[p.style] &&
    Number.isInteger(p.price) &&
    p.price > 0 &&
    p.price <= 9999999 &&
    typeof p.visible === 'boolean'
  )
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
  const json = (status, value) => {
    const raw = JSON.stringify(typeof value === 'string' ? { error: value } : value)
    const zip = gzip && raw.length > 1024
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...(zip ? { 'Content-Encoding': 'gzip' } : {}),
    })
    res.end(zip ? gzipSync(raw) : raw)
  }
  try {
    if (path === '/api/catalog' && method === 'GET') return json(200, store.catalog())
    if (!path.startsWith('/api/')) return json(404, 'Página não encontrada.')
    let input = {}
    if (method !== 'GET') {
      if (
        req.headers['content-type'] !== 'application/json' ||
        req.headers['sec-fetch-site'] === 'cross-site'
      )
        return json(403, 'Origem inválida.')
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 8192) return json(413, 'Envio muito grande.')
      }
      try {
        input = JSON.parse(body) || {}
      } catch {
        return json(400, 'Formato inválido.')
      }
    }
    const now = Date.now()
    for (const [key, time] of sessions) if (time < now) sessions.delete(key)
    const sid = req.headers.cookie?.match(/(?:^|; *)flora=([0-9a-f]+)/)?.[1]
    function cookie(key, seconds) {
      const secure =
        process.env.NODE_ENV === 'production' || req.headers['x-forwarded-proto'] === 'https'
      res.setHeader(
        'Set-Cookie',
        `flora=${key}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${seconds}${secure ? '; Secure' : ''}`,
      )
    }
    if (path === '/api/login' && method === 'POST') {
      attempts = attempts.filter((t) => t > now - 60000)
      if (attempts.length >= 12) return json(429, 'Aguarde um minuto para tentar novamente.')
      if (typeof input.password !== 'string' || !timingSafeEqual(hash(input.password), hash(password))) {
        attempts.push(now)
        return json(401, 'Senha incorreta.')
      }
      sessions.delete(sid)
      const key = token()
      sessions.set(key, now + 28800000)
      cookie(key, 28800)
      return json(200, store.catalog(true))
    }
    if (!sessions.has(sid)) return json(401, 'Faça login para continuar.')
    if (path === '/api/logout' && method === 'POST') {
      sessions.delete(sid)
      cookie('', 0)
      return json(200, {})
    }
    if (path === '/api/admin' && method === 'GET') return json(200, store.catalog(true))
    if (path === '/api/phone' && method === 'PUT') {
      if (typeof input.phone !== 'string' || (input.phone && !/^55[1-9]\d{9,10}$/.test(input.phone)))
        return json(400, 'Informe 55, DDD e número.')
      store.setPhone(input.phone)
    } else {
      const id = Number(path.match(/^\/api\/products\/([1-9]\d{0,8})$/)?.[1])
      if ((method === 'POST' && path === '/api/products') || (method === 'PUT' && id)) {
        if (!valid(input)) return json(400, 'Confira os dados do produto.')
        if (!store.save(id, input)) return json(404, 'Produto não encontrado.')
      } else if (method === 'DELETE' && id) {
        if (!store.remove(id)) return json(404, 'Produto não encontrado.')
      } else return json(404, 'Rota não encontrada.')
    }
    return json(200, store.catalog(true))
  } catch (err) {
    console.error(err)
    json(500, 'Erro ao processar a solicitação.')
  }
})
server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () =>
  console.log('Flora na porta', server.address().port),
)
