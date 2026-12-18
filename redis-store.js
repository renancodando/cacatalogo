import { createHash } from 'node:crypto'
import { initialCatalog } from './examples.js'

// One versioned document for this small catalog. Compare before writing so
// concurrent functions cannot silently undo unrelated changes.
const key = 'flora:catalog:v1'
const compareAndSet = `
  local previous=redis.call('GET',KEYS[1]) or ''
  if previous~=ARGV[1] then return 0 end
  redis.call('SET',KEYS[1],ARGV[2])
  return 1`

export function redisStore(url, token, password = '') {
  async function command(...body) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify(body),
    })
    if (!response.ok) throw Error('Armazenamento indisponível')
    const data = await response.json()
    if (data.error) throw Error('Comando do armazenamento recusado')
    return data.result
  }
  const sessionKey = (id) =>
    'flora:session:' +
    createHash('sha256')
      .update(password + ':' + id)
      .digest('hex')
  const decode = (raw) => (raw === null ? initialCatalog() : JSON.parse(raw))
  async function change(edit) {
    for (let i = 0; i < 4; i++) {
      const raw = await command('GET', key)
      const doc = decode(raw)
      const result = edit(doc)
      if (!result) return null
      if (await command('EVAL', compareAndSet, 1, key, raw ?? '', JSON.stringify(doc))) return result
    }
    throw Error('Conflito ao salvar catálogo')
  }
  return {
    sessions: {
      set: (id) => command('SET', sessionKey(id), '1', 'EX', 28800),
      has: (id) => command('EXISTS', sessionKey(id)),
      delete: (id) => command('DEL', sessionKey(id)),
    },
    async catalog(admin = false) {
      const { products, phone } = decode(await command('GET', key))
      return { products: admin ? products : products.filter((p) => p.visible), phone }
    },
    setPhone(phone) {
      return change((doc) => {
        doc.phone = phone
        return true
      })
    },
    save(id, { name, category, price, description, badge, style, visible }) {
      return change((doc) => {
        const index = id ? doc.products.findIndex((p) => p.id === id) : doc.products.length
        if (index < 0) return null
        const next = id || doc.nextId++
        doc.products[index] = {
          id: next,
          name,
          category,
          price,
          description,
          badge,
          style,
          visible: +visible,
        }
        return next
      })
    },
    remove(id) {
      return change((doc) => {
        const index = doc.products.findIndex((p) => p.id === id)
        if (index < 0) return null
        doc.products.splice(index, 1)
        return true
      })
    },
  }
}
