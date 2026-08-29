#!/usr/bin/env node

/**
 * Sila USB outer supervisor.
 *
 * The supervisor owns only portable process lifecycle: optional gateway start,
 * readiness polling, Harness launch, and gateway teardown. The Harness profile
 * remains a normal dsh application and does not import this file.
 */

import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const PORTABLE_ROOT = dirname(fileURLToPath(import.meta.url))
const DEFAULT_BASE_URL = 'http://127.0.0.1:8080/v1'
const DEFAULT_TIMEOUT_MS = 120_000

function parseArgs(argv) {
  const options = { enableGateway: undefined, gatewayCommand: undefined, baseURL: undefined, healthURL: undefined }
  const harnessArgs = []
  let forwarding = false
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (forwarding) {
      harnessArgs.push(arg)
      continue
    }
    if (arg === '--') {
      forwarding = true
    } else if (arg === '--enable-gateway') {
      options.enableGateway = true
    } else if (arg === '--no-gateway') {
      options.enableGateway = false
    } else if (arg === '--gateway-command') {
      options.gatewayCommand = requireValue(argv, ++index, arg)
    } else if (arg === '--gateway-base-url') {
      options.baseURL = requireValue(argv, ++index, arg)
    } else if (arg === '--gateway-health-url') {
      options.healthURL = requireValue(argv, ++index, arg)
    } else if (arg === '--help' || arg === '-h') {
      printHelp()
      process.exit(0)
    } else {
      harnessArgs.push(arg)
    }
  }
  return { options, harnessArgs }
}

function requireValue(argv, index, flag) {
  const value = argv[index]
  if (value === undefined || value.startsWith('--')) throw new Error(`${flag} requires a value`)
  return value
}

function printHelp() {
  process.stdout.write(`Sila Nine USB Harness\n\n`)
  process.stdout.write(`Usage: portable/launch.bat [supervisor options] -- <dsh task arguments>\n`)
  process.stdout.write(`       portable/launch.sh  [supervisor options] -- <dsh task arguments>\n\n`)
  process.stdout.write(`Options:\n`)
  process.stdout.write(`  --enable-gateway             start the configured local gateway\n`)
  process.stdout.write(`  --no-gateway                  use an already-running gateway or configured adapter\n`)
  process.stdout.write(`  --gateway-command <command>   command used to start the gateway\n`)
  process.stdout.write(`  --gateway-base-url <url>      OpenAI-compatible gateway base URL\n`)
  process.stdout.write(`  --gateway-health-url <url>    readiness URL; defaults to <base>/health\n`)
}

async function loadManifest() {
  const path = process.env.SILA_RUNTIME_MANIFEST ?? join(PORTABLE_ROOT, 'runtime.manifest.json')
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch (error) {
    if (error?.code === 'ENOENT') return {}
    throw new Error(`cannot read Sila runtime manifest ${path}: ${error.message}`, { cause: error })
  }
}

async function askToEnableGateway() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) return false
  const readline = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = await readline.question('Enable the local model gateway? [Y/n] ')
    return answer.trim() === '' || /^y(es)?$/i.test(answer.trim())
  } finally {
    readline.close()
  }
}

function childExit(child) {
  return new Promise((resolve) => {
    if (child.exitCode !== null) {
      resolve(child.exitCode)
      return
    }
    child.once('exit', (code) => resolve(code ?? 1))
  })
}

async function waitForHealth(child, healthURL, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  let lastError = 'not checked'
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`gateway exited before readiness (code ${child.exitCode})`)
    try {
      const response = await fetch(healthURL, { signal: AbortSignal.timeout(2_000) })
      if (response.ok) return
      lastError = `HTTP ${response.status}`
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error)
    }
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  throw new Error(`gateway did not become ready at ${healthURL}: ${lastError}`)
}

async function main() {
  const { options, harnessArgs } = parseArgs(process.argv.slice(2))
  const manifest = await loadManifest()
  const manifestGateway = manifest.gateway ?? {}
  const baseURL = options.baseURL ?? process.env.SILA_GATEWAY_BASE_URL ?? manifestGateway.baseURL ?? DEFAULT_BASE_URL
  const healthURL = options.healthURL ?? process.env.SILA_GATEWAY_HEALTH_URL ?? manifestGateway.healthURL ?? new URL('/health', baseURL).toString()
  const gatewayCommand = options.gatewayCommand ?? process.env.SILA_GATEWAY_COMMAND ?? manifestGateway.command
  const enableGateway = options.enableGateway ?? await askToEnableGateway()

  if (enableGateway && typeof gatewayCommand !== 'string' || enableGateway && gatewayCommand.trim() === '') {
    throw new Error('gateway enabled but no command is configured; set SILA_GATEWAY_COMMAND or use --gateway-command')
  }

  const environment = {
    ...process.env,
    DSH_HOME: process.env.DSH_HOME ?? join(ROOT, '.dsh'),
    SILA_GATEWAY_BASE_URL: baseURL,
    DEEPSEEK_BASE_URL: process.env.DEEPSEEK_BASE_URL ?? baseURL,
  }
  let gateway
  try {
    if (enableGateway) {
      process.stderr.write(`sila: starting gateway; waiting for ${healthURL}\n`)
      gateway = spawn(gatewayCommand, { cwd: ROOT, env: environment, shell: true, stdio: 'inherit' })
      await waitForHealth(gateway, healthURL, Number(manifestGateway.startupTimeoutMs ?? DEFAULT_TIMEOUT_MS))
      process.stderr.write('sila: gateway is ready\n')
    }
    const dshCommand = process.env.SILA_DSH_COMMAND ?? 'dsh'
    const harness = spawn(dshCommand, ['--profile', 'sila-local', ...harnessArgs], {
      cwd: ROOT,
      env: environment,
      shell: true,
      stdio: 'inherit',
    })
    process.exitCode = await childExit(harness)
  } finally {
    if (gateway !== undefined && gateway.exitCode === null) {
      process.stderr.write('sila: stopping gateway\n')
      gateway.kill()
    }
  }
}

main().catch((error) => {
  process.stderr.write(`sila: ${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
})
