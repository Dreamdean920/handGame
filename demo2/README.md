# Demo 2 · 手势对战

单机练习和局域网双人对战共用一套手势。使用 Node.js 22。以下 Windows PowerShell 命令在 `demo2` 目录执行。

## 单机练习

```powershell
npm.cmd ci --registry=https://registry.npmjs.org --replace-registry-host=always
npm.cmd run dev
```

打开终端显示的 localhost 地址，允许浏览器使用摄像头。页面会显示手势模型和摄像头状态。MediaPipe WASM 和手势模型由项目本地提供，游玩无需 Gemini 密钥。

## 同一 Wi-Fi 双人对战

1. 房主安装上面的页面依赖，再安装共享对战服务的依赖：

   ```powershell
   npm.cmd ci --prefix ../lan-game/server --registry=https://registry.npmjs.org --replace-registry-host=always
   ```

2. 用 PowerShell 7 执行 `pwsh -File ./lan.ps1`。如果电脑有多个网卡，用 `-Address` 指定 Wi-Fi 网卡的实际 IPv4，例如 `pwsh -File ./lan.ps1 -Address 192.168.1.20`。保持终端打开，允许 Node.js 在 Windows 专用网络上接受连接。
3. 脚本会在 `.lan/` 生成有效期 60 天的本地证书。房主和朋友都需要在测试设备上信任 `.lan/handGame.cer`。Windows 可导入当前用户的「受信任的根证书颁发机构」。含私钥的 `.lan/server.pfx` 保存在房主电脑。更新证书时移除旧的 `server.pfx` 后重启脚本，再信任新证书。
4. 房主打开 `https://localhost:3443`，朋友打开终端显示的 Network 地址。双方允许摄像头权限，进入「双人联机」。一方创建房间，另一方输入六位房间码加入，双方点「准备」。
5. 握拳至少半秒，再伸出食指和中指可施放雷击。每次命中扣 25 HP，全技能共用 1 秒冷却。结算后双方点「再来一局」即可满血重开。

摄像头需要 localhost 或浏览器信任的 HTTPS。画面黑屏时，先确认浏览器信任证书、站点和系统都已授权摄像头，并检查摄像头是否被其他应用占用。网页无法打开时，检查两台设备能否在同一 Wi-Fi 中互访。

## 构建

`npm.cmd run build` 生成 `dist/`。双人房间需要同源 Socket.IO 服务，`npm.cmd run preview` 仅预览静态页面。若要用共享服务提供构建产物，参见 [服务说明](../lan-game/README.md#预览-demo2-构建产物)。
