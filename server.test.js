import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

test('catálogo, autorização e persistência', async (t) => {
  const dir = mkdtempSync('./test-data-')
  const password = randomUUID()
  let server, base
  async function start() {
    server = spawn(process.execPath, ['local.js'], {
      env: { ...process.env, PORT: '0', DATA_DIR: dir, ADMIN_PASSWORD: password },
    })
    const [line] = await once(server.stdout, 'data')
    base = 'http://127.0.0.1:' + line.toString().trim().split(' ').pop() + '/api/'
  }
  async function stop() {
    const done = once(server, 'exit')
    server.kill()
    await done
  }
  t.after(async () => {
    if (server.exitCode === null && !server.killed) await stop()
    rmSync(dir, { recursive: true })
  })
  await start()
  let cookie = ''
  async function request(path, method = 'GET', body, status = 200) {
    const r = await fetch(base + path, {
      method,
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
    assert.equal(r.status, status)
    if (r.headers.has('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0]
    return r.json()
  }
  const catalog = () => request('catalog')
  const before = await catalog()
  assert.equal(before.products.length, 8)
  await request('products/1', 'DELETE', {}, 401)
  await request('login', 'POST', { password: 'wrong' }, 401)
  await request('login', 'POST', { password })
  await request('phone', 'PUT', { phone: '123' }, 400)
  await request('phone', 'PUT', { phone: '5511999999999' })
  const product = { ...before.products[0], visible: false }
  await request('products', 'POST', { ...product, price: -1 }, 400)
  const added = await request('products', 'POST', product)
  assert.equal(added.products.length, 9)
  assert.equal((await catalog()).products.length, 8)
  const path = 'products/' + added.products.at(-1).id
  await request(path, 'PUT', { ...product, visible: true })
  await stop()
  await start()
  const after = await catalog()
  assert.equal(after.products.length, 9)
  assert.equal(after.phone, '5511999999999')
  await request('admin', 'GET', undefined, 401)
  await request('login', 'POST', { password })
  await request(path, 'DELETE', {})
  assert.deepEqual((await catalog()).products, before.products)
  const previous = cookie
  await request('logout', 'POST', {})
  cookie = previous
  await request('admin', 'GET', undefined, 401)
})

test('função Vercel sem credenciais serve catálogo e bloqueia escrita sem disco', async (t) => {
  const { createServer } = await import('node:http')
  for (const name of ['UPSTASH_REDIS_REST_URL', 'KV_REST_API_URL']) {
    const old = process.env[name]
    delete process.env[name]
    t.after(() => {
      if (old !== undefined) process.env[name] = old
    })
  }
  const { default: handler } = await import('./api/handler.js')
  const server = createServer(handler).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port + '/api/'
  for (const path of ['catalog', 'handler?route=catalog']) {
    const response = await fetch(url + path)
    assert.equal(response.status, 200)
    assert.equal((await response.json()).products.length, 8)
  }
  assert.equal((await fetch(url + 'products/1', { method: 'DELETE' })).status, 503)
})
