import { JwtTokenExpired } from 'hono/utils/jwt/types'
import { createMiddleware } from 'hono/factory'

import { redisClient } from '@/services/connect-redis.ts'
import { verifyToken } from '@/utils/token.ts'
import { tokenEnums } from '@/utils/enums.ts'
import { User } from '@/models/user.ts'

async function getUser(_id: string): Promise<userVarT | null> {
  const redisKey = `useru:${_id}`

  let user: any = await redisClient.get(redisKey)
  if (user) return JSON.parse(user)

  user = await User.findById(_id)
    .select('_id isBlocked isDeleted')
    .lean()

  if (user) {
    await redisClient.set(redisKey, JSON.stringify(user), {
      expiration: {
        type: 'EX',
        value: 60 * 60 * 24, // 1 day
      },
    })

    return user
  }

  return null
}

const authMiddleware = createMiddleware(async (c, next) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')
    if (!token) return c.json({ message: 'Unauthorized' }, 401)

    const { _id, type } = await verifyToken(token, tokenEnums.accessToken)

    if (type !== tokenEnums.accessToken) return c.json({ message: 'Invalid token' }, 400)

    const user = await getUser(_id as string)
    if (!user) return c.json({ message: 'User not found' }, 400)

    if (user.isDeleted || user.isBlocked) return c.json({ message: 'Access denied' }, 400)

    c.set('user', user)

    await next()
  } catch (error) {
    if (error instanceof JwtTokenExpired) {
      return c.json({ message: 'Token expired' }, 401)
    }
    return c.json({ message: 'Invalid token' }, 400)
  }
})

export default authMiddleware
