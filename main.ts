import { HTTPException } from 'hono/http-exception'
import { secureHeaders } from 'hono/secure-headers'
import { rateLimiter } from 'hono-rate-limiter'
import { getConnInfo } from 'hono/deno'
import { compress } from 'hono/compress'
import { logger } from 'hono/logger'
import { cors } from 'hono/cors'
import { Hono } from 'hono'

import mongoose from 'mongoose'

import { authMiddleware } from '@/middlewares/auth.ts'

import accountRoutes from '@/routes/account.ts'

import { env, mostRestrictedRoutes_rl } from '@/utils/enums.ts'
import { redisClient } from '@/services/connect-redis.ts'
import { auth } from '@/services/auth.ts'

const app = new Hono().basePath('api')

app.use(logger())
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }))
app.use(secureHeaders())
app.use(compress())

app.on(['POST', 'GET'], '/auth/*', (c) => auth.handler(c.req.raw))

app.use(rateLimiter({
  limit: (c) => {
    const mr = mostRestrictedRoutes_rl.some((a) => c.req.path.endsWith(a))
    return mr ? 20 : 100
  },
  windowMs: 15 * 60 * 1000,

  keyGenerator: (c) => {
    const { remote } = getConnInfo(c as any)
    const address = remote.address
    return `${address}`
  },

  handler: (c) => c.json({ message: 'Too many requests' }, 429),
}) as any)

app.get('/health', (c) => c.json({ status: 'ok' }))

app.use(authMiddleware)

app.route('/account', accountRoutes)

app.notFound((c) => c.json({ message: 'Route not found' }, 404))

app.onError((err, c) => {
  if (err instanceof HTTPException) return err.getResponse()
  console.log(err)
  return c.json({ message: err?.message || 'Internal sever eror' }, 500)
})

const shutdown = (signal: string) => {
  console.log(`Shutting down (${signal})`)
  mongoose.connection.close()
  redisClient.quit()
  Deno.exit(0)
}

Deno.addSignalListener('SIGINT', () => shutdown('SIGINT'))

try {
  Deno.addSignalListener('SIGBREAK', () => shutdown('SIGBREAK'))
} catch { /**/ }

try {
  Deno.addSignalListener('SIGTERM', () => shutdown('SIGTERM'))
} catch { /**/ }

Deno.serve(app.fetch)
