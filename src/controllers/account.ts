import type { Context } from 'hono'

import type { zContext } from '@/types/index.d.ts'

import { forgotPass, resendVerifyEmail as resendVerifyEmailTemp, welcome } from '@/mail-templates/index.ts'

import { emailObjSchema, userSchema } from '@/schemas/general.ts'
import {
  loginSchema,
  refreshTokenSchema,
  resetPassSchema,
  updatePasswordSchema,
  verifyAccountSchema,
} from '@/schemas/account.ts'

import { transporter } from '@/services/transporter.ts'

import { deleteRefreshTokenCookie, setRefreshTokenCookie } from '@/utils/cookie.ts'
import { comparePasswords, hashPassword } from '@/utils/password.ts'
import { getToken, verifyToken } from '@/utils/token.ts'
import { env, tokenEnums } from '@/utils/enums.ts'
import { generateOtp } from '@/utils/general.ts'

import { User } from '@/models/user.ts'

export const exists = async (c: zContext<{ query: typeof emailObjSchema }>) => {
  const { email } = c.req.valid('query')

  const isExists = await User.findOne({ email }).select('_id email').lean()
  return c.json({ isExists: !!isExists })
}

export const register = async (c: zContext<{ json: typeof userSchema }>) => {
  const { email, password, ...rest } = c.req.valid('json')

  const userExist = await User.findOne({ email }).select('_id email').lean()
  if (userExist) return c.json({ message: 'Email already exists' }, 400)

  const hashedPass = await hashPassword(password)

  const user = new User({
    ...rest,
    email,
    password: hashedPass,
  })

  await user.save()

  const { subject, html } = await welcome(user._id.toString())
  try {
    await transporter.sendMail({
      to: email,
      from: env.EMAIL_ID,
      subject,
      html,
    })
  } catch (error) {
    console.log('welcome mail error', error)
  }

  return c.json({ message: 'User saved successfully' })
}

export const login = async (c: zContext<{ json: typeof loginSchema }>) => {
  const { email, password } = c.req.valid('json')

  const user = await User.findOne({ email })
    .select('_id email password fullName')
    .lean()

  if (!user) return c.json({ message: 'Cannot find user in db' }, 401)

  const result = await comparePasswords(password, user.password)
  if (!result) return c.json({ message: 'Password not matched' }, 400)

  const payload: any = { _id: user._id.toString() }

  const refresh_token = await getToken(payload, tokenEnums.refreshToken)
  const access_token = await getToken(payload, tokenEnums.accessToken)

  await User.updateOne({ _id: user._id }, {
    $push: {
      refreshTokens: {
        $each: [refresh_token],
        $slice: -5,
      },
    },
  })

  const output = {
    access_token,
    _id: user._id,
    email: user.email,
    fullName: user.fullName,
  }

  setRefreshTokenCookie(c, refresh_token)

  return c.json(output)
}

export async function accessToken(c: zContext<{ cookie: typeof refreshTokenSchema }>) {
  const refresh_token = c.req.valid('cookie')[tokenEnums.refreshToken]

  const { _id, type } = await verifyToken(refresh_token, tokenEnums.refreshToken)

  if (type !== tokenEnums.refreshToken) return c.json({ message: 'Invalid token' }, 400)

  const user = await User.findOne({ _id, refreshTokens: refresh_token })
    .select('_id')
    .lean()

  if (!user) return c.json({ message: 'Invalid refresh token or User not found' }, 400)

  const payload: any = { _id: user._id.toString() }
  const access_token = await getToken(payload, tokenEnums.accessToken)

  return c.json({ access_token })
}

export async function forgetPass(c: zContext<{ json: typeof emailObjSchema }>) {
  const { email } = c.req.valid('json')

  const user = await User.findOne({ email }).select('_id').lean()

  if (!user) return c.json({ message: 'User not found' }, 400)

  const verifiyOtp = generateOtp()

  await User.updateOne({ _id: user._id }, { verifiyOtp })

  const { subject, html } = forgotPass(verifiyOtp)
  try {
    await transporter.sendMail({
      to: email,
      from: env.EMAIL_ID,
      subject,
      html,
    })
  } catch (error) {
    console.log('forgot-pass', error)
  }

  return c.json({ message: 'Passkey sent to email successfully' })
}

export async function resetPass(c: zContext<{ json: typeof resetPassSchema }>) {
  const { email, password, otp } = c.req.valid('json')

  const user = await User.findOne({ email }).select('_id').lean()
  if (!user) return c.json({ message: 'User not found' }, 400)

  if (!password) return c.json({ message: "Password shouldn't be empty" }, 400)

  if (Number(otp) !== user.verifiyOtp) return c.json({ message: 'OTP not matched' }, 400)

  const hashedPass = await hashPassword(password)

  await User.updateOne({ _id: user._id }, {
    password: hashedPass,
    verifiyOtp: undefined,
  })

  return c.json({ message: 'Password reseted successfully' })
}

export async function verifyAccount(c: zContext<{ json: typeof verifyAccountSchema }>) {
  const { token } = c.req.valid('json')

  const { _id, type } = await verifyToken(token, tokenEnums.verifyToken)

  if (type !== tokenEnums.verifyToken) return c.json({ message: 'Invalid token' }, 400)

  const user = await User.findOne({ _id }).select('_id email').lean()
  if (!user) return c.json({ message: 'User not found' }, 400)

  await User.updateOne({ _id }, { isVerified: true })

  return c.json({ messgae: 'Account verified successfully' })
}

export async function resendVerifyEmail(c: zContext<{ json: typeof emailObjSchema }>) {
  const { email } = c.req.valid('json')

  const user = await User.findOne({ email }).select('_id').lean()
  if (!user) return c.json({ message: 'User not found' }, 400)

  const { subject, html } = await resendVerifyEmailTemp(user._id.toString())
  try {
    await transporter.sendMail({
      to: email,
      from: env.EMAIL_ID,
      subject,
      html,
    })
  } catch (error) {
    console.log('resend-verify', error)
  }

  return c.json({ message: 'Verification email sent successfully' })
}

export const me = async (c: Context<Env>) => {
  const user = c.get('user')

  const userDetail = await User.findById(user._id)
    .select('-password -refreshTokens -__v')
    .lean()

  return c.json(userDetail)
}

export const updatePassword = async (c: zContext<{ json: typeof updatePasswordSchema }>) => {
  const { oldPassword, newPassword } = c.req.valid('json')
  const { _id } = c.get('user')

  if (oldPassword === newPassword) return c.json({ message: 'New password should be different from old password' }, 400)

  const user = await User.findById(_id).select('password').lean()
  if (!user) return c.json({ message: 'User not found' }, 400)

  const result = await comparePasswords(oldPassword, user.password)
  if (!result) return c.json({ message: 'Password not matched' }, 400)

  const password = await hashPassword(newPassword)

  await User.updateOne({ _id }, { password })

  return c.json({ message: 'Password updated successfully' })
}

export const logout = async (c: zContext<{ cookie: typeof refreshTokenSchema }>) => {
  const refresh_token = c.req.valid('cookie')[tokenEnums.refreshToken]
  const user = c.get('user')

  await User.updateOne({ _id: user._id }, {
    $pull: { refreshTokens: refresh_token },
  })

  deleteRefreshTokenCookie(c)
  return c.json({ message: 'User logged out successfully' })
}
