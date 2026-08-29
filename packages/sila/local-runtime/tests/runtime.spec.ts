import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import SilaLocalRuntime, { resolveSilaLocalRuntime } from '../src/index.ts'

const contexts: Context[] = []

afterEach(async () => {
  await Promise.all(contexts.splice(0).map(ctx => ctx.fiber.dispose()))
})

describe('Sila local runtime', () => {
  it('resolves a loopback gateway without retaining secrets', () => {
    expect(resolveSilaLocalRuntime({}, {
      SILA_GATEWAY_BASE_URL: 'http://127.0.0.1:8080/v1/',
      SILA_MODEL_ID: 'deepseek-local',
    })).toEqual({
      baseURL: 'http://127.0.0.1:8080/v1',
      model: 'deepseek-local',
      enabled: true,
    })
  })

  it('allows the profile to boot without a gateway when not required', () => {
    expect(resolveSilaLocalRuntime({}, {})).toEqual({ enabled: false })
  })

  it('rejects non-loopback endpoints and missing required endpoints', () => {
    expect(() => resolveSilaLocalRuntime({ requireGateway: true }, {})).toThrow(/gateway URL is required/)
    expect(() => resolveSilaLocalRuntime({ baseURL: 'https://example.com' })).toThrow(/must target/)
  })

  it('composes as a real Cordis service', async () => {
    const ctx = new Context()
    contexts.push(ctx)
    await ctx.plugin(SilaLocalRuntime, { baseURL: 'http://localhost:9000' })
    expect(ctx.silaLocalRuntime.runtime).toEqual({
      baseURL: 'http://localhost:9000',
      enabled: true,
    })
  })
})
