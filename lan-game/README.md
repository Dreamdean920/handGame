# 局域网对战服务

`server/battle.cjs` 为 [demo2](../demo2/README.md) 和独立简版道场提供 Socket.IO 房间、施法校验和结算。浏览器在本地识别双手，联机施法消息只包含技能 ID 和施法编号。

## 独立道场

安装 Node.js 22 或更新版，在 lan-game 目录打开 PowerShell：

```powershell
cd server
npm.cmd ci --registry=https://registry.npmjs.org --replace-registry-host=always
$env:PORT = '5018'
npm.cmd start
```

保持窗口打开，在房主电脑访问 http://localhost:5018 。Ctrl+C 停止前台服务。省略 PORT 时默认 5000。若提示 EADDRINUSE，请使用已运行的服务，或换一个端口并同步修改网址。

## 让朋友的摄像头可用

1. 房主运行 ipconfig，找到正在使用的无线网卡 IPv4。以下以 192.168.1.23 为例，每处都替换成实际地址。
2. 房主安装 mkcert，在个人证书目录（仓库外）运行以下命令。若本机已在同一端口运行 HTTP 服务，请先结束该服务或另选端口。

   ```powershell
   mkcert -install
   mkcert -cert-file arena.pem -key-file arena-key.pem localhost 127.0.0.1 192.168.1.23
   $env:TLS_CERT = (Resolve-Path arena.pem).Path
   $env:TLS_KEY = (Resolve-Path arena-key.pem).Path
   $env:PORT = '5019'
   mkcert -CAROOT
   ```

3. 将最后一条命令输出目录中的 **rootCA.pem** 通过可信方式复制到朋友设备。保管好 rootCA-key.pem 和 arena-key.pem。另一台 Windows 设备可在 PowerShell 运行 `certutil -user -addstore Root rootCA.pem`，重启浏览器。iOS 需安装 CA 描述文件，并在“关于本机 → 证书信任设置”启用完全信任；Android 在安全设置中安装 CA 证书，并使用信任用户 CA 的浏览器。
4. 房主在设置过 TLS 环境变量的同一个 PowerShell 中切换到 lan-game/server，运行 `npm.cmd start`。朋友打开 **https://192.168.1.23:5019**，房主打开 **https://localhost:5019**。确认浏览器正常信任证书。IP 改变后按新地址重新签发服务器证书。
5. 如果朋友打不开网页，确认两端在同一非访客网络，路由器允许设备互访。在 Windows 专用网络配置文件上允许 Node.js 入站，或在管理员 PowerShell 运行以下局域网限定规则：

   ```powershell
   New-NetFirewallRule -DisplayName 'HandGame LAN 5019' -Direction Inbound -Action Allow -Protocol TCP -LocalPort 5019 -Profile Private -RemoteAddress LocalSubnet
   ```

## 玩一局

房主点“创建房间”，把六位房间码发给朋友。朋友打开相同服务的网址并输入房间码加入。双方点“开启摄像头”并允许访问，各自点“准备”。每人 100 HP，每次命中扣 25，全技能共享 1 秒冷却。试着握拳至少半秒，再伸出食指和中指做剑指。其余五种技能见页面内“技能手势”。双方根据服务器广播显示命中和血量。结算后双方都点“再来一局”即可满血重开。离开或断线会关闭房间，重连后可重新建房。

摄像头需要 localhost 或浏览器信任的 HTTPS。检查地址栏站点权限、系统摄像头隐私设置，关闭占用摄像头的软件。浏览器还需能访问 jsDelivr 和 Google Storage 下载 MediaPipe 及模型；画面出现但模型加载失败时检查这两个域名。修复后重试开启摄像头。

## 预览 demo2 构建产物

在 `demo2` 构建后，从仓库根目录运行以下命令。服务仅监听环回地址。

```powershell
npm.cmd ci --prefix lan-game/server --registry=https://registry.npmjs.org --replace-registry-host=always
$env:DEMO2_PUBLIC = '1'
$env:PORT = '5000'
npm.cmd --prefix lan-game/server start
```

从 `http://localhost:5000` 打开页面。跨设备联机使用 [demo2 的 HTTPS 启动脚本](../demo2/README.md#同一-wi-fi-双人对战)。

## 早期 WebRTC 原型

`client/src` 是早期 React 客户端，使用单独的 WebRTC 信令服务。从仓库根目录安装依赖：

```powershell
npm.cmd ci --prefix lan-game/server --registry=https://registry.npmjs.org --replace-registry-host=always
npm.cmd ci --prefix lan-game/client --registry=https://registry.npmjs.org --replace-registry-host=always
```

然后分别在两个终端启动信令与页面：

```powershell
npm.cmd --prefix lan-game/server run start:webrtc
```

```powershell
npm.cmd --prefix lan-game/client run dev
```

打开 Vite 打印的 localhost 地址。旧客户端固定连接 5000 端口，请先停止占用该端口的独立道场。原型通过 Vite 开发模式试用，TypeScript 生产构建仍有既有错误。
