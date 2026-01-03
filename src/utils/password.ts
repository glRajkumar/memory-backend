import { hash, verify } from '@felix/argon2'

export async function hashPassword(password: string) {
  // const opts = {
  //   memoryCost: 65536,
  //   timeCost: 3,
  //   parallelism: 1,
  //   outputLen: 32,
  //   algorithm: 2,
  // }
  return await hash(password) // , opts
}

export async function verifyPassword({ password, hash: hashedPassword }: { password: string; hash: string }) {
  return await verify(hashedPassword, password)
}
