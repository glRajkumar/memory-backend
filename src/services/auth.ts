import { betterAuth } from 'better-auth/minimal'
import { mongodbAdapter } from 'better-auth/adapters/mongodb'
import mongoose from 'mongoose'

import { connectRedis, redisClient } from './connect-redis.ts'
import { connectMongo } from './connect-mongo.ts'

try {
  await Promise.all([connectMongo(), connectRedis()])
} catch {
  Deno.exit(1)
}

const db = mongoose.connection.getClient().db('memory')

export const auth = betterAuth({
  database: mongodbAdapter(db as any),
  emailAndPassword: {
    enabled: true,
  },
  secondaryStorage: {
    get: async (key) => await redisClient.get(key),
    set: async (key, value, ttl) => {
      if (ttl) await redisClient.set(key, value, { EX: ttl })
      else await redisClient.set(key, value)
    },
    delete: async (key) => {
      await redisClient.del(key)
    },
  },
})
