<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1sBqTxVL7sRsoqxg-2JudIanACdrLWAA0

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## 同一 Wi-Fi 双人对战

房主在 handGame/demo2 目录打开 PowerShell。首次运行先执行以下两条命令安装页面和共享 Socket.IO 服务的依赖。

```powershell
npm.cmd ci
npm.cmd ci --prefix ../lan-game/server
```

原来的本机启动命令为 `npm.cmd run dev`，打开终端打印的 localhost 地址即可单机游玩。

联机时使用 PowerShell 7 执行 `pwsh -File ./lan.ps1`。多网卡电脑可以用 `-Address 192.168.1.20` 指定房主实际的 Wi-Fi IPv4 地址。保持终端打开，允许 Windows 防火墙在专用网络上接受连接。两台设备都需要能访问原游戏使用的 MediaPipe CDN 和模型下载地址。

脚本生成有效期 60 天的本地证书。将 **.lan/handGame.cer** 私下传给朋友，在测试设备上安装并信任此证书（Windows 可导入当前用户的“受信任的根证书颁发机构”）。私钥 server.pfx 留在房主电脑。证书过期后删除 .lan/server.pfx 并重启脚本，再次安装新证书。测试结束可移除信任。设备若限制自签证书，请使用该设备信任且包含房主地址的服务器证书。

房主打开 https://localhost:3443 ，朋友在同一 Wi-Fi 打开终端显示的 Network 地址，例如 https://192.168.1.20:3443 。两人授权摄像头，点击“双人联机”。房主点击“创建房间”，朋友输入六位房间码并点击“加入房间”。双方点击“准备”后用原有手势蓄力、释放。每次命中扣 25 HP，冷却一秒。结算后双方点击“再来一局”即可重开，也可以返回大厅。摄像头画面和手部坐标只在各自设备处理。
