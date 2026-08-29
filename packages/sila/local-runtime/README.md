---
description: "Validated configuration seam for a loopback model gateway supervised outside the Harness profile."
kind: "package-reference"
---

# @deepseek-ai/dsh-sila-local-runtime

English | [中文](README.zh.md)

## Summary

This package provides `ctx.silaLocalRuntime`, a small configuration service for the Sila local profile. It resolves a loopback OpenAI-compatible gateway URL and an optional model identifier from explicit configuration or environment variables. It never starts a process, loads model weights, performs health checks, or owns shutdown.

## Service

The service accepts `baseURL`, `baseUrlEnv`, `modelEnv`, and `requireGateway`. The default URL variable is `SILA_GATEWAY_BASE_URL`; the default model variable is `SILA_MODEL_ID`. Only `localhost`, `127.0.0.1`, and `::1` endpoints are accepted. Secrets are not read or retained by this package.

The outer USB supervisor sets `SILA_GATEWAY_BASE_URL` and the adapter-compatible `DEEPSEEK_BASE_URL` after it starts the gateway. The Harness then uses its normal LLM seam and session lifecycle.

## Model Experience

### Local gateway route

#### What the model sees

The model receives the same prompt and tools as the composed Harness profile, while requests use the configured `SILA_GATEWAY_BASE_URL` route when enabled.

#### Token effect

None beyond the selected provider and model route.

#### KV Cache effect

None beyond the selected provider and model route.

## Known Limitations and Deferred Work

- **No process ownership** — gateway startup, readiness, restart, and teardown belong to the outer USB layer.
- **Loopback only** — remote gateways are intentionally outside this package's local-runtime contract.

### Dev Note

The package is a configuration seam, not a model adapter. A future Sila adapter may consume this service if the gateway protocol requires behavior beyond the existing DeepSeek-compatible adapter.
