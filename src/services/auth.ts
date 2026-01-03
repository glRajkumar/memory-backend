import { createAuthMiddleware } from 'better-auth/api'
import { mongodbAdapter } from 'better-auth/adapters/mongodb'
import { betterAuth } from 'better-auth/minimal'
import mongoose from 'mongoose'

import { connectRedis, redisClient } from './connect-redis.ts'
import { connectMongo } from './connect-mongo.ts'

import {
  sendDeleteAccountVerification,
  sendResetPassword,
  sendVerificationEmail,
  welcomeEmail,
} from '@/emails/index.ts'

try {
  await Promise.all([connectMongo(), connectRedis()])
} catch {
  Deno.exit(1)
}

const db = mongoose.connection.getClient().db('memory')

export const auth = betterAuth({
  user: {
    modelName: 'users',
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification,
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword,
  },
  emailVerification: {
    sendVerificationEmail,
  },
  secondaryStorage: {
    get: async (key) => {
      return await redisClient.get(key)
    },
    set: async (key, value, ttl) => {
      if (ttl) await redisClient.set(key, value, { EX: ttl })
      else await redisClient.set(key, value)
    },
    delete: async (key) => {
      await redisClient.del(key)
    },
  },
  database: mongodbAdapter(db as any),
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path.startsWith('/sign-up')) {
        const user = ctx.context.newSession?.user ?? {
          name: ctx.body.name,
          email: ctx.body.email,
        }

        if (user != null) {
          await welcomeEmail(user)
        }
      }
    }),
  },
})
