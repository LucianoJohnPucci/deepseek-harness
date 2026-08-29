# Sila Nine USB 外部层

[English](README.md) | 中文

本目录中的文件有意位于 DeepSeek Harness profile 与 plugin package 之外。它们负责可移植的进程生命周期：解析 USB 根目录，按需启动把随附模型加载到宿主 GPU 内存的网关，等待就绪，启动 `dsh --profile sila-local`，并在 Harness 退出后停止网关。

将 `runtime.manifest.example.json` 复制为 USB drive 上的 `runtime.manifest.json`，并为选定的模型 runtime 设置网关命令。该命令必须提供 HTTP health endpoint 与 OpenAI 兼容的 chat endpoint。模型权重与生成的 `.dsh/` 状态属于部署产物，不提交到此 repository。

使用已经运行的网关：

```sh
portable/launch.sh --no-gateway -- "inspect the workspace"
```

启动并监管网关：

```sh
portable/launch.sh --enable-gateway -- "inspect the workspace"
```

在交互式终端中，如果省略两个 gateway flag，supervisor 会询问是否启用网关。supervisor 将 `SILA_GATEWAY_BASE_URL` 与 `DEEPSEEK_BASE_URL` 导出给 Harness 进程，不会通过命令行参数传递或记录凭证。

网关命令依赖部署，因为模型加载方式与 GPU backend 因平台而异。因此，外部层提供稳定的生命周期约定，而不是打包 inference 实现。
