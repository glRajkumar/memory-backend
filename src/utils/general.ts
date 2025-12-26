export function generateOtp() {
  const otp = Math.floor(100000 + Math.random() * 900000)
  console.log(otp)
  return otp
}

export function isEmail(email: string) {
  const emailRegex = /^\S+@\S+\.\S+$/
  return emailRegex.test(email)
}
