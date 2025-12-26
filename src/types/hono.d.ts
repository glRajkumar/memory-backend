type userVarT = {
  _id: string
  isBlocked: boolean
  isDeleted: boolean
}

type Env = {
  Variables: {
    user: userVarT
  }
}
