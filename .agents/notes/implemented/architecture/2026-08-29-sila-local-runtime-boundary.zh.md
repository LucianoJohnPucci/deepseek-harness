# Agent Note: Sila local profile 与 USB runtime 边界

Status: implemented

[English](2026-08-29-sila-local-runtime-boundary.md) | 中文

## Problem

Sila Nine 需要一个本地 DeepSeek Harness 部署：可以通过 USB 携带，按需将随附模型加载到宿主 GPU，并通过本地网关运行 Harness 任务，同时不把进程生命周期耦合到 Harness agent tree。

## Decision

Sila branch 增加 `@deepseek-ai/dsh-sila-local`，作为位于 `dsh-base` 与 `dsh-headless` 之上的 profile bundle；同时增加 `@deepseek-ai/dsh-sila-local-runtime`，作为已验证的配置服务。profile 消费 `SILA_GATEWAY_BASE_URL` 或 `DEEPSEEK_BASE_URL`，只接受环回网关 URL，并保持现有 LLM seam 与 agent loop 不变。

`portable/` 是外部层。其 supervisor 可以启动部署提供的网关命令，等待 health URL，启动 `dsh --profile sila-local`，通过环境变量传递网关端点，并在 Harness 进程退出后关闭网关。模型权重、GPU 加载、健康检查行为与进程所有权留在 Cordis plugin 组合之外。

随附 CLI 将 `sila-local` 识别为 startup-only profile template，按顺序使用 `dsh-base`、`dsh-headless` 与 `dsh-sila-local`。

## Alternatives considered

**将 USB launcher 与网关 supervisor 嵌入 Harness plugin**：不采用，因为进程所有权、就绪与关闭会同 profile 组合耦合，并使 Harness package 负责依赖部署的 GPU runtime。

**立即添加新的 Sila LLM adapter**：首个切片不采用，因为现有 DeepSeek adapter 已支持通过环境变量选择兼容的 base URL；只有在网关协议需要额外行为时，才添加专用 adapter。

**让 profile 持有模型文件或凭证**：不采用，因为 USB 分发路径与 secret 处理属于部署问题，模型权重与 secret value 都不应进入 source control。

## Consequences

- fork 现在拥有稳定的 `dsh --profile sila-local` 组合入口，供后续 Sila 工具与规则扩展。
- 外部 launcher 可以在不改变 Harness 进程的情况下启用或跳过网关启动。
- 本地网关必须提供兼容的 HTTP API 与 readiness endpoint；本 branch 不提供 inference backend。
- 当前 profile 是 headless 且每次一次性运行；未来 SDK 或 interactive surface 可以复用同一个 runtime service。
