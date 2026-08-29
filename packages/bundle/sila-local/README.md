---
description: "Sila Nine local profile bundle for a DeepSeek Harness headless agent using an externally supervised gateway."
kind: "package-bundle"
---

# @deepseek-ai/dsh-sila-local

English | [中文](README.zh.md)

## Summary

This bundle adds the `sila-local` profile layer over `dsh-base` and `dsh-headless`. It selects the Sila Nine persona, reads the local model route from `SILA_MODEL_ID`, points the DeepSeek adapter at `DEEPSEEK_BASE_URL` or `SILA_GATEWAY_BASE_URL`, and mounts `@deepseek-ai/dsh-sila-local-runtime` for validated gateway facts.

## Use this package

The shipped profile is initialized by the CLI:

```sh
dsh --profile sila-local "inspect the workspace"
```

The outer USB supervisor supplies the endpoint and may start the model gateway before invoking this profile. A pre-existing gateway can be used by setting `SILA_GATEWAY_BASE_URL`; setting `SILA_REQUIRE_GATEWAY=true` makes the profile fail fast when it is absent.

## Model Experience

### Local profile route

#### What the model sees

The model sees the Sila Nine persona and the normal base tool roster; the profile routes requests to the configured `SILA_MODEL_ID` and local gateway when the outer layer enables it.

#### Token effect

The profile adds one short persona; gateway protocol overhead is outside the Harness prompt contract.

#### KV Cache effect

The Sila persona and selected model are stable for a profile process; endpoint changes require a new process.

## Known Limitations and Deferred Work

- **Headless surface** — this first profile runs one task per invocation; an interactive or SDK surface can compose the same runtime plugin later.
- **External gateway** — model loading, readiness, restart, and shutdown are owned by `portable/` rather than this bundle.

### Dev Note

Profile composition is declared in `cordis.patch.yml`; the plugin package is intentionally independently replaceable.
