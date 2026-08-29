---
description: "由 Harness profile 外部监管的环回模型网关的已验证配置 seam。"
kind: "package-reference"
---

# @deepseek-ai/dsh-sila-local-runtime

[English](README.md) | 中文

## 概述

本包提供 `ctx.silaLocalRuntime`，是 Sila local profile 使用的小型配置服务。它从显式配置或环境变量解析环回 OpenAI 兼容网关 URL 与可选模型标识符。本包不会启动进程、加载模型权重、执行健康检查，也不负责关闭进程。

## 服务

服务接受 `baseURL`、`baseUrlEnv`、`modelEnv` 与 `requireGateway`。默认 URL 变量是 `SILA_GATEWAY_BASE_URL`，默认模型变量是 `SILA_MODEL_ID`。只接受 `localhost`、`127.0.0.1` 与 `::1` 端点。本包不会读取或保留 secret。

外部 USB supervisor 启动网关后设置 `SILA_GATEWAY_BASE_URL` 与适配器兼容的 `DEEPSEEK_BASE_URL`。Harness 随后使用现有 LLM seam 与会话生命周期。

## 模型体验

### 本地网关路由

#### What the model sees

模型收到组合后的 Harness profile 提供的相同提示词与工具；启用时，请求使用配置的 `SILA_GATEWAY_BASE_URL` 路由。

#### Token effect

除选定的 provider 与模型路由外，不产生影响。

#### KV Cache effect

除选定的 provider 与模型路由外，不产生影响。

## 已知限制与暂缓事项

- **不拥有进程**：网关启动、就绪、重启与关闭属于外部 USB 层。
- **仅限环回**：远程网关不属于本包的 local-runtime 约定。

### 开发备注

本包是配置 seam，而不是模型适配器。如果网关协议需要超出现有 DeepSeek 兼容适配器的行为，未来可由 Sila adapter 消费此服务。
