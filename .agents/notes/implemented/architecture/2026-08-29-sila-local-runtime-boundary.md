# Agent Note: Sila local profile and USB runtime boundary

Status: implemented

English | [中文](2026-08-29-sila-local-runtime-boundary.zh.md)

## Problem

Sila Nine needs a local DeepSeek Harness deployment that can be carried on a USB drive, optionally load a bundled model into the host GPU, and then run Harness tasks through a local gateway without coupling process lifecycle to the Harness agent tree.

## Decision

The Sila branch adds `@deepseek-ai/dsh-sila-local` as a base-plus-headless profile bundle and `@deepseek-ai/dsh-sila-local-runtime` as a validated configuration service. The profile consumes `SILA_GATEWAY_BASE_URL` or `DEEPSEEK_BASE_URL`, accepts only loopback gateway URLs, and leaves the existing LLM seam and agent loop intact.

The `portable/` directory is an outer layer. Its supervisor optionally starts a deployment-provided gateway command, waits for a health URL, launches `dsh --profile sila-local`, forwards the gateway endpoint through environment variables, and tears down the gateway after the Harness process exits. Model weights, GPU loading, health behavior, and process ownership remain outside Cordis plugin composition.

The shipped CLI recognizes `sila-local` as a startup-only profile template with ordered bundles `dsh-base`, `dsh-headless`, and `dsh-sila-local`.

## Alternatives considered

**Embedding the USB launcher and gateway supervisor in a Harness plugin** — rejected because process ownership, readiness, and teardown would become coupled to profile composition and would make the Harness package responsible for deployment-specific GPU runtimes.

**Adding a new Sila LLM adapter immediately** — rejected for the first slice because the existing DeepSeek adapter already supports an environment-selected compatible base URL; a dedicated adapter can be added later only if gateway protocol behavior requires it.

**Making the profile own model files or credentials** — rejected because USB distribution paths and secret handling are deployment concerns, and neither weights nor secret values belong in source control.

## Consequences

- The fork has a stable `dsh --profile sila-local` composition point for future Sila tools and rules.
- The outer launcher can enable or skip gateway startup without changing the Harness process.
- A local gateway must expose a compatible HTTP API and readiness endpoint; this branch does not provide an inference backend.
- The current profile is headless and one-shot; an SDK or interactive Sila surface can reuse the runtime service later.
