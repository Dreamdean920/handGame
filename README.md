# HandGame

用摄像头识别手势的浏览器游戏。玩家用握拳、剑指等动作蓄力和施法，可以单机练习，也可以和同一 Wi-Fi 上的朋友对战。

## 快速开始

使用 Node.js 22 和 npm。在仓库根目录运行：

```sh
cd demo2
npm ci --registry=https://registry.npmjs.org --replace-registry-host=always
npm run dev
```

在本机打开终端显示的 localhost 地址（默认 `http://localhost:3000`），允许浏览器使用摄像头。Windows 局域网双人对战的服务安装、HTTPS 证书和房间操作见 [demo2 联机指南](demo2/README.md#同一-wi-fi-双人对战)。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| [`demo2/`](demo2/) | 主试玩版本，含单机练习、双人房间、技能特效和本地手势模型。 |
| [`demo1/`](demo1/) | 早期单机原型，可选 Gemini 战斗播报。参见 [运行说明](demo1/README.md)。 |
| [`lan-game/`](lan-game/) | 为 `demo2` 提供对战结算，也可独立启动简版道场。目录中还保留早期 WebRTC 原型。参见 [服务说明](lan-game/README.md)。 |
| [`gesture_types.yaml.txt`](gesture_types.yaml.txt) · [`gesture_types.yaml2.html.txt`](gesture_types.yaml2.html.txt) | 手势与技能设计资料。 |

`demo2` 的摄像头画面和手部坐标在各自浏览器中处理。联机时，服务器根据玩家提交的技能 ID 和施法编号结算伤害、冷却与胜负。
