import { Session, User } from 'better-auth'

type Env = {
  Variables: {
    user: User
    session: Session
  }
}
