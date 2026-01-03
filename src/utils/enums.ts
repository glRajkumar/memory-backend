export const env = {
  MONGODB_URL: Deno.env.get('MONGODB_URL') || '',
  REDIS_URL: Deno.env.get('REDIS_URL') || '',

  FRONTEND_URL: Deno.env.get('BETTER_AUTH_URL') || '',

  EMAIL_ID: Deno.env.get('EMAIL_ID') || '',
  EMAIL_PASS: Deno.env.get('EMAIL_PASS') || '',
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
