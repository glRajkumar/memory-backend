import { Hono } from 'hono'

import { me } from '@/controllers/account.ts'

const accountRoutes = new Hono()

accountRoutes
  .get('/me', me)

export default accountRoutes
