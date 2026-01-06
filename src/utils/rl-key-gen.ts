import { getConnInfo } from 'hono/deno'
import { Context } from 'hono'

import { Env } from '../types/hono.d.ts'

export function rlKeyGen(c: Context<Env>) {
  const user = c.get('user')
  const session = c.get('session')

  const authId = user ? `${user.id}:${session.id}` : ''
  if (authId) return authId

  const clientId = c.req.header('cf-connecting-ip') ||
    c.req.header('x-real-ip') ||
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    getConnInfo(c).remote.address

  return clientId ? `ip:${clientId}` : 'unknown'
}
