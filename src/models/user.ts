import { model, Schema } from 'mongoose'

const userSchema = new Schema({
  fullName: {
    type: String,
    required: [true, 'Full Name is required'],
    minlength: [3, 'Full Name should atleast 3 letter'],
  },

  email: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    match: [/\S+@\S+\.\S+/, 'Email is not valid'],
  },

  password: {
    type: String,
    required: [true, 'Password is required'],
  },

  refreshTokens: [{ type: String }],

  isDeleted: {
    type: Boolean,
    default: false,
  },

  isBlocked: {
    type: Boolean,
    default: false,
  },

  emailVerified: {
    type: Boolean,
    default: false,
  },

  verifiyOtp: {
    type: Number,
  },
}, { timestamps: true })

export const User = model('User', userSchema)
