import { hash, verify } from 'bcrypt'

export async function hashPassword(password: string): Promise<string> {
  return await hash(password)
}

export async function comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
  return await verify(password, hashedPassword)
}
