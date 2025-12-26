export const env = {
  MONGODB_URL: Deno.env.get('MONGODB_URL') || '',
  REDIS_URL: Deno.env.get('REDIS_URL') || '',

  ACCESS_TOKEN_SECRET: Deno.env.get('ACCESS_TOKEN_SECRET') || '',
  REFRESH_TOKEN_SECRET: Deno.env.get('REFRESH_TOKEN_SECRET') || '',

  FRONTEND_URL: Deno.env.get('FRONTEND_URL') || '',
  NODE_ENV: Deno.env.get('NODE_ENV') || '',

  EMAIL_ID: Deno.env.get('EMAIL_ID') || '',
  EMAIL_PASS: Deno.env.get('EMAIL_PASS') || '',
} as const

export type token_types = 'accessToken' | 'verifyToken' | 'refreshToken'
export const tokenEnums = {
  verifyToken: 'verifyToken',
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
} as const

export const tokenValidity = {
  verifyToken: 60 * 15, // 15 min
  accessToken: 60 * 30, // 30 min
  refreshToken: 60 * 60 * 24 * 7, // 7 days
} as const

export const mostRestrictedRoutes_rl = [
  'health',
  'login',
  'register',
  'access-token',
  'forgot-pass',
  'reset-pass',
  'verify',
] as const
