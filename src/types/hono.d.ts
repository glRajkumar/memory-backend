import { auth } from '../services/auth.ts'

type userVarT = {
  _id: string
  isBlocked: boolean
  isDeleted: boolean
}

type Env = {
  Variables: {
    user: typeof auth.$Infer.Session.user
    session: typeof auth.$Infer.Session.session
  }
}
