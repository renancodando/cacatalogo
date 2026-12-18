import { createHandler } from '../handler.js'
import { initialCatalog } from '../examples.js'
import { redisStore } from '../redis-store.js'

const {
  UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN,
  KV_REST_API_URL,
  KV_REST_API_TOKEN,
  ADMIN_PASSWORD,
} = process.env
const url = UPSTASH_REDIS_REST_URL || KV_REST_API_URL
const token = UPSTASH_REDIS_REST_URL ? UPSTASH_REDIS_REST_TOKEN : KV_REST_API_TOKEN
// Deploys without storage can serve the example storefront but never accept writes.
const store =
  url && token
    ? redisStore(url, token, ADMIN_PASSWORD)
    : {
        readOnly: true,
        catalog: initialCatalog,
      }
const handle = createHandler(store, ADMIN_PASSWORD)
export default function handler(req, res) {
  const { pathname, searchParams } = new URL(req.url, 'https://localhost')
  const path = pathname === '/api/handler' ? '/api/' + searchParams.get('route') : pathname
  return handle(req, res, path)
}
