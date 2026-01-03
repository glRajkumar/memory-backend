import type { Context } from 'hono'

import type { Env } from '../types/hono.d.ts'

export const me = (c: Context<Env>) => {
  const user = c.get('user')

  return c.json(user)
}
