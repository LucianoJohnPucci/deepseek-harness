/**
 * Configuration seam between the Sila Harness profile and an externally
 * supervised local model gateway.
 *
 * This plugin deliberately does not spawn, health-check, or terminate a
 * gateway. The portable USB supervisor owns that process lifecycle.
 * @module @deepseek-ai/dsh-sila-local-runtime
 */

import { Context, Service } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'

const DEFAULT_BASE_URL_ENV = 'SILA_GATEWAY_BASE_URL'
const DEFAULT_MODEL_ENV = 'SILA_MODEL_ID'

/** Runtime configuration supplied by the Sila profile or its outer launcher. */
export interface Config {
  /** Explicit OpenAI-compatible gateway URL; otherwise read from `baseUrlEnv`. */
  baseURL?: string
  /** Environment variable containing the gateway URL. */
  baseUrlEnv?: string
  /** Environment variable containing the model identifier. */
  modelEnv?: string
  /** Fail profile startup when no gateway URL is available. */
  requireGateway?: boolean
}

/** Immutable gateway facts exposed to profile consumers without secret values. */
export interface SilaLocalRuntimeState {
  /** Normalized loopback gateway URL, when configured. */
  readonly baseURL?: string
  /** Selected model identifier, when configured. */
  readonly model?: string
  /** Whether the outer layer supplied a gateway endpoint. */
  readonly enabled: boolean
}

/** Validate and normalize one Sila local runtime configuration. */
export function resolveSilaLocalRuntime(
  config: Config = {},
  environment: Readonly<Record<string, string | undefined>> = process.env,
): SilaLocalRuntimeState {
  const baseUrlEnv = config.baseUrlEnv ?? DEFAULT_BASE_URL_ENV
  const modelEnv = config.modelEnv ?? DEFAULT_MODEL_ENV
  const rawBaseURL = config.baseURL ?? environment[baseUrlEnv]
  const rawModel = environment[modelEnv]

  if (rawBaseURL === undefined || rawBaseURL.trim() === '') {
    if (config.requireGateway === true) {
      throw new Error(`sila-local-runtime: gateway URL is required; set ${baseUrlEnv}`)
    }
    return { enabled: false }
  }

  const url = parseLoopbackURL(rawBaseURL)
  const model = rawModel?.trim()
  if (model === '') throw new Error(`sila-local-runtime: ${modelEnv} must not be blank`)
  return {
    baseURL: url,
    ...model === undefined ? {} : { model },
    enabled: true,
  }
}

function parseLoopbackURL(value: string): string {
  let url: URL
  try {
    url = new URL(value)
  } catch (cause) {
    throw new Error(`sila-local-runtime: gateway URL is invalid: ${JSON.stringify(value)}`, { cause })
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('sila-local-runtime: gateway URL must use http or https')
  }
  if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    throw new Error('sila-local-runtime: gateway URL must target localhost, 127.0.0.1, or ::1')
  }
  url.hash = ''
  url.search = ''
  url.pathname = url.pathname.replace(/\/+$/, '') || '/'
  return url.toString().replace(/\/$/, '')
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    silaLocalRuntime: SilaLocalRuntime
  }
}

/** Provides validated local-gateway facts to Sila profile extensions. */
export class SilaLocalRuntime extends Service {
  static Config: z<Config> = z.object({
    baseURL: z.string(),
    baseUrlEnv: z.string().default(DEFAULT_BASE_URL_ENV),
    modelEnv: z.string().default(DEFAULT_MODEL_ENV),
    requireGateway: z.boolean().default(false),
  })

  readonly runtime: SilaLocalRuntimeState

  constructor(ctx: Context, config: Config = {}) {
    super(ctx, 'silaLocalRuntime')
    this.runtime = resolveSilaLocalRuntime(config)
  }
}

export default SilaLocalRuntime
