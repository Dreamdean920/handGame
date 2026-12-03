# Demo 1 · 手势施法原型

早期单机版本，用浏览器摄像头识别手势并显示技能特效和战斗播报。当前主试玩入口是 [demo2](../demo2/README.md)。

## 本机运行

使用 Node.js 22。在 `demo1` 目录执行：

```sh
npm install
npm run dev
```

打开终端显示的 localhost 地址，允许使用摄像头。MediaPipe 运行时和模型由浏览器从 jsDelivr 和 Google Storage 加载。

默认使用内置战斗播报。若要在本地试用 Gemini 播报，可在 `demo1/.env.local` 设置 `GEMINI_API_KEY` 后重启。Vite 会把该密钥写入前端构建产物，公开构建请使用空密钥。
