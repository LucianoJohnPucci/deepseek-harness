# Sila local runtime implementation plan

## Objective

Ship a pinned Sila branch of DeepSeek Harness with a `sila-local` profile, a
gateway-facing runtime plugin, and a separate portable USB launcher boundary.

## Work slices

1. Add the `sila-local` runtime service with validation and composition tests.
2. Add the `sila-local` profile bundle and wire it into the shipped profile templates.
3. Add the portable launcher/supervisor as an outer process boundary.
4. Add package, architecture, and user documentation for the boundary.
5. Run focused tests and repository quality checks, then publish the branch to the fork.

## Invariants

- The outer supervisor owns gateway process start, readiness, and teardown.
- The Harness profile consumes a loopback/OpenAI-compatible endpoint through environment configuration.
- No model weights, API tokens, or generated runtime state are committed.
- The Sila additions mount through existing bundle and service seams; the agent loop is unchanged.
