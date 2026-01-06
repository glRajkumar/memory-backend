import { createMiddleware } from 'hono/factory'

import { publicRoutes } from '@/utils/enums.ts'
import { auth } from '@/services/auth.ts'

export const authMiddleware = createMiddleware(async (c, next) => {
  const isPublic = publicRoutes.some((a) => c.req.path.endsWith(a))
  if (isPublic) return await next()

  const session = await auth.api.getSession({ headers: c.req.raw.headers })

  if (!session) return c.json({ message: 'Unauthorized' }, 401)

  c.set('user', session.user)
  c.set('session', session.session)
  await next()
})
