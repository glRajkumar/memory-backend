import { z } from 'zod'

export const emailSchema = z.email('Invalid email address')

export const passwordSchema = z.string('Password is required')
  .min(6, 'Password must be at least 6 characters')
  .max(18, 'Password must be at most 18 characters')

export const emailObjSchema = z.object({
  email: emailSchema,
})

export const userSchema = z.object({
  email: emailSchema.optional(),
  password: passwordSchema,
  fullName: z.string('Full Name is required').min(3, 'Full Name must be at least 3 characters'),
})

export const skipLimitSchema = z.object({
  skip: z.coerce.number().optional().default(0),
  limit: z.coerce.number().optional().default(10),
}).optional()

export const _idParamSchema = z.object({
  _id: z.string('ID is required'),
})

const acceptedImages = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif']
const maxSize = 5 * 1024 * 1024

export const imgFileSchema = z.instanceof(File, { message: 'Please upload a valid image' })
  .refine((file) => acceptedImages.includes(file.type), {
    message: 'Only .jpg, .jpeg, .png, .webp, .avif formats are supported',
  })
  .refine((file) => file.size <= maxSize, {
    message: 'Max file size is 5MB',
  })
