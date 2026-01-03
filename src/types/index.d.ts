import type { Context, ValidationTargets } from 'hono'
import type { z } from 'zod'

import type { Env } from './hono.d.ts'

type zContext<Targets extends Partial<Record<keyof ValidationTargets, z.ZodTypeAny>>> = Context<
  Env,
  '',
  {
    out: {
      [K in keyof Targets]: z.infer<Targets[K]>
    }
  }
>
