/** Package-owned invariant companion for the Sila local runtime service. */

import type { Context } from '@deepseek-ai/cordis'
import type { InvariantInstaller } from '@deepseek-ai/dsh-invariants'

const PACKAGE_NAME = '@deepseek-ai/dsh-sila-local-runtime'

export const name = 'sila-local-runtime-invariant'
export const inject = ['invariants']

const install: InvariantInstaller = (_ctx: Context, fail) => {
  if (PACKAGE_NAME !== '@deepseek-ai/dsh-sila-local-runtime') fail('package identity changed')
}

export const apply = (ctx: Context): Promise<() => void> =>
  Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install))
