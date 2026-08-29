# Sila Nine USB outer layer

English | [中文](README.zh.md)

The files in this directory are intentionally outside the DeepSeek Harness profile and plugin packages. They own portable process lifecycle: resolving the USB root, optionally starting the gateway that loads the bundled model into host GPU memory, waiting for readiness, launching `dsh --profile sila-local`, and stopping the gateway when the Harness exits.

Copy `runtime.manifest.example.json` to `runtime.manifest.json` on the USB drive and set the gateway command for the selected model runtime. The command must expose an HTTP health endpoint and an OpenAI-compatible chat endpoint. The model weights and generated `.dsh/` state are deployment artifacts and are not committed to this repository.

Run with an already-running gateway:

```sh
portable/launch.sh --no-gateway -- "inspect the workspace"
```

Run and supervise the gateway:

```sh
portable/launch.sh --enable-gateway -- "inspect the workspace"
```

On an interactive terminal, omitting both gateway flags asks whether to enable it. The supervisor exports `SILA_GATEWAY_BASE_URL` and `DEEPSEEK_BASE_URL` to the Harness process. It does not pass credentials through command-line arguments or log them.

The gateway command is deployment-specific because model loading and GPU backends vary by platform. The outer layer is therefore a stable lifecycle contract, not a bundled inference implementation.
