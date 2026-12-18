import { randomBytes, timingSafeEqual, createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { styles } from './public/art.js'

const hash = (s) => createHash('sha256').update(s).digest()
const token = () => randomBytes(32).toString('hex')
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

export function createHandler(store, password) {
  const sessions = store.sessions || new Map()
  let attempts = []
  return async function handle(req, res, path) {
    const method = req.method
    const gzip = /\bgzip\b/.test(req.headers['accept-encoding'])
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
      if (path === '/api/catalog' && method === 'GET') return json(200, await store.catalog())
      if (!path.startsWith('/api/')) return json(404, 'Página não encontrada.')
      if (!password || password.length < 12 || store.readOnly)
        return json(
          503,
          'Painel indisponível. Configure o armazenamento e a senha de administração na Vercel.',
        )
      let input = {}
      if (method !== 'GET') {
        if (
          req.headers['content-type'] !== 'application/json' ||
          req.headers['sec-fetch-site'] === 'cross-site'
        )
          return json(403, 'Origem inválida.')
        if (req.body !== undefined) {
          input = req.body || {}
          if (JSON.stringify(input).length > 8192) return json(413, 'Envio muito grande.')
        } else {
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
      }
      const now = Date.now()
      if (sessions instanceof Map)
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
        if (
          typeof input.password !== 'string' ||
          !timingSafeEqual(hash(input.password), hash(password))
        ) {
          attempts.push(now)
          return json(401, 'Senha incorreta.')
        }
        if (sid) await sessions.delete(sid)
        const key = token()
        await sessions.set(key, now + 28800000)
        cookie(key, 28800)
        return json(200, await store.catalog(true))
      }
      if (!sid || !(await sessions.has(sid))) return json(401, 'Faça login para continuar.')
      if (path === '/api/logout' && method === 'POST') {
        if (sid) await sessions.delete(sid)
        cookie('', 0)
        return json(200, {})
      }
      if (path === '/api/admin' && method === 'GET') return json(200, await store.catalog(true))
      if (path === '/api/phone' && method === 'PUT') {
        if (typeof input.phone !== 'string' || (input.phone && !/^55[1-9]\d{9,10}$/.test(input.phone)))
          return json(400, 'Informe 55, DDD e número.')
        await store.setPhone(input.phone)
      } else {
        const id = Number(path.match(/^\/api\/products\/([1-9]\d{0,8})$/)?.[1])
        if ((method === 'POST' && path === '/api/products') || (method === 'PUT' && id)) {
          if (!valid(input)) return json(400, 'Confira os dados do produto.')
          if (!(await store.save(id, input))) return json(404, 'Produto não encontrado.')
        } else if (method === 'DELETE' && id) {
          if (!(await store.remove(id))) return json(404, 'Produto não encontrado.')
        } else return json(404, 'Rota não encontrada.')
      }
      return json(200, await store.catalog(true))
    } catch (err) {
      console.error(err)
      json(500, 'Erro ao processar a solicitação.')
    }
  }
}
