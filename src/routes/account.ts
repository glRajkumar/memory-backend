import { Hono } from 'hono'

import {
  accessToken,
  exists,
  forgetPass,
  login,
  logout,
  me,
  register,
  resendVerifyEmail,
  resetPass,
  updatePassword,
  verifyAccount,
} from '@/controllers/account.ts'

import {
  loginSchema,
  refreshTokenSchema,
  resetPassSchema,
  updatePasswordSchema,
  verifyAccountSchema,
} from '@/schemas/account.ts'
import { emailObjSchema, userSchema } from '@/schemas/general.ts'
import { zv } from '@/schemas/custom-validate.ts'

import { authMiddleware } from '@/middlewares/auth.ts'

const accountRoutes = new Hono()

accountRoutes
  .get('/exists', zv('query', emailObjSchema), exists)
  .post('/login', zv('json', loginSchema), login)
  .post('/register', zv('json', userSchema), register)
  .post('/access-token', zv('cookie', refreshTokenSchema), accessToken)
  .post('/forgot-pass', zv('json', emailObjSchema), forgetPass)
  .post('/reset-pass', zv('json', resetPassSchema), resetPass)
  .post('/verify', zv('json', verifyAccountSchema), verifyAccount)

accountRoutes.use(authMiddleware)

accountRoutes
  .get('/me', me)
  .post('/resend-verify-email', zv('json', emailObjSchema), resendVerifyEmail)
  .put('/password', zv('json', updatePasswordSchema), updatePassword)
  .put('/logout', zv('cookie', refreshTokenSchema), logout)

export default accountRoutes
