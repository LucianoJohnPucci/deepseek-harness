---
description: "Sila Nine 本地 profile bundle：使用外部监管网关运行 DeepSeek Harness headless agent。"
kind: "package-bundle"
---

# @deepseek-ai/dsh-sila-local

[English](README.md) | 中文

## 概述

本 bundle 在 `dsh-base` 与 `dsh-headless` 之上增加 `sila-local` profile 层。它选择 Sila Nine persona，从 `SILA_MODEL_ID` 读取本地模型路由，把 DeepSeek adapter 指向 `DEEPSEEK_BASE_URL` 或 `SILA_GATEWAY_BASE_URL`，并挂载 `@deepseek-ai/dsh-sila-local-runtime` 以提供已验证的网关信息。

## 使用本包

CLI 会初始化内置 profile：

```sh
dsh --profile sila-local "inspect the workspace"
```

外部 USB supervisor 会在调用 profile 前提供端点，并可启动模型网关。设置 `SILA_GATEWAY_BASE_URL` 即可使用已运行的网关；设置 `SILA_REQUIRE_GATEWAY=true` 后，缺少端点时 profile 会快速失败。

## 模型体验

### 本地 profile 路由

#### What the model sees

模型看到 Sila Nine persona 与 base 的标准工具集合；外部层启用后，profile 会将请求路由到配置的 `SILA_MODEL_ID` 与本地网关。

#### Token effect

profile 增加一条简短 persona；网关协议开销不属于 Harness 提示词约定。

#### KV Cache effect

Sila persona 与选定模型在一个 profile 进程内保持稳定；端点变更需要启动新进程。

## 已知限制与暂缓事项

- **Headless surface**：首个 profile 每次调用运行一个任务；之后可由 interactive 或 SDK surface 复用同一个 runtime plugin。
- **外部网关**：模型加载、就绪、重启与关闭由 `portable/` 负责，而不是由本 bundle 负责。

### 开发备注

Profile 组合声明在 `cordis.patch.yml` 中；plugin package 保持可独立替换。
