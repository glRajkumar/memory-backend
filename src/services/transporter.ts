import nodemailer from 'nodemailer'
import { env } from '@/utils/enums.ts'

export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: env.EMAIL_ID,
    pass: env.EMAIL_PASS,
  },
})
