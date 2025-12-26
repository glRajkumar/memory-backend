import { z } from 'zod'

import { emailSchema, passwordSchema } from './general.ts'
import { tokenEnums } from '@/utils/enums.ts'

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

export const refreshTokenSchema = z.object({
  [tokenEnums.refreshToken]: z.string('Refresh token is required'),
})

export const resetPassSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  otp: z.number('OTP is required')
    .refine((val) => val.toString().length === 6, {
      error: 'OTP must be exactly 6 digits',
    }),
})

export const verifyAccountSchema = z.object({
  token: z.string('Token is required'),
})

export const updatePasswordSchema = z.object({
  oldPassword: passwordSchema,
  newPassword: passwordSchema,
})
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: 'New password should be different from old password',
    path: ['newPassword'],
  })
