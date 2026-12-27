# Bili Music Player — Bilibili + Subsonic 音乐播放器

[English](README.md) | **简体中文**

[![Tests](https://img.shields.io/github/actions/workflow/status/SayHell0W0rld/bilibili-music-player-subsonic/test.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=Tests)](https://github.com/SayHell0W0rld/bilibili-music-player-subsonic/actions/workflows/test.yml)
[![License](https://img.shields.io/github/license/SayHell0W0rld/bilibili-music-player-subsonic?style=for-the-badge&label=License)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2022.15-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](compose.yaml)
[![Subsonic](https://img.shields.io/badge/Subsonic-Read--only%20API-8A2BE2?style=for-the-badge)](docs/DEPLOYMENT.md)

Bili Music 把 B 站公开音频资源变成浏览器里完整的音乐播放器：一个搜索框、真正的播放队列、歌单、播放记录、同步歌词、优先无损播放，以及沉浸式纯享歌词页面。它以单个自托管 Web 应用的形式运行在笔记本、台式机或家用服务器上——不需要桌面客户端，不需要安装 App，也不需要本地音乐库。

它同时提供一套**只读的 Subsonic 兼容 API**，因此同一个服务也能接入 Subsonic 客户端和智能家居音乐场景，例如通过 [TrackFerry](https://github.com/madrays/trackferry) + Home Assistant 接入小米 / 小爱音箱。你可以只把它当网页播放器用，也可以只把它当 B 站音频的 Subsonic 音源，或者两者兼得。

> **非官方项目。** 与 Bilibili、Subsonic 官方无关联，也未获其认可或支持。
> 项目只解析公开可播放的视频，不绕过付费内容、充电专属、会员限制或 DRM。
> B 站 API 与登录规则随时可能变化；使用风险自负，并请遵守平台条款。

![Bili Music 播放器](docs/screenshots/bili-readme-player-light.png)

![Bili Music 纯享歌词模式](docs/screenshots/bili-readme-pure-lyrics.png)

## 为什么选择 Bili Music Player

B 站存着海量音乐，但它的页面是为视频设计的。找歌、维护播放队列、看同步歌词、平衡不同视频之间的响度，或者只想把屏幕留给歌词——这些都不是视频页擅长的事。下载并维护本地音乐库能解决这些问题，但要付出存储空间、下载时间和元数据整理的成本。

Bili Music 走的是另一条路：**搜索 B 站公开音频，立刻像听音乐一样播放**——再通过 Subsonic 把同一份曲库交给你的其他音乐设备。

### 1. 面向歌曲而不是视频片段的搜索

原始的 B 站搜索得到的只是一列视频。Bili Music 在 `search.mjs` 里加了一层面向歌曲的处理：

- 规范化歌名与歌手信号，包括带引号的歌名和歌手提示；
- 读取同主题视频的证据，让同一首歌的歌手在不同投稿之间收敛；
- 过滤教程、vlog、合集等视频噪声；
- 按歌名键对同一首歌的多个翻唱去重；
- 保持较严格的多词覆盖率，避免不相关的“部分命中”。

排序与降噪规则由 `test/search.test.mjs` 中的单元测试覆盖；`scripts/search-live-regression.mjs` 的在线回归用例涵盖热门歌、冷门歌、常用词歌名、不存在的歌、拼写错误的查询以及异常输入。

### 2. 真正的音乐播放器，而不是视频页

浏览器播放器才是主产品，它包含：

- **播放队列**：支持单曲移除与清空，与播放记录相互独立；
- **歌单**：内置“喜欢”列表和自定义歌单；
- **播放模式**：顺序播放、列表循环、单曲循环、随机播放；
- **音量平衡**：平衡不同视频之间的响度差异，可随时关闭；
- **同步歌词**：自动跟随、手动滚动宽限期、时间轴偏移、可切换歌词源，以及全屏**纯享歌词模式**；
- **优先无损音频**：有 FLAC DASH 音频时优先使用，其次 AAC；无损直链失败时自动回退；
- **真实音质标签**：界面显示实际选中的编码与码率（例如 `FLAC 无损 2866 kbps` 或 `AAC-LC 210 kbps`），而不是笼统的 “HQ” 徽章；
- **主题**：自动 / 浅色 / 深色，自动模式跟随系统配色；
- **响应式布局**：桌面端可收纳侧边栏，以及独立的手机端布局。

### 3. 让其他设备也能用上的 Subsonic 音源

大多数音乐软件都已经会说 Subsonic。Bili Music 不再另造协议，而是直接暴露一套：

- **只读 Subsonic API**：`ping`、`search3`、`stream`（带不带 `.view` 后缀都可以）；
- **标准认证**：明文 `u`/`p`，或标准的 `u`/`t`/`s` MD5 令牌方案；
- **稳定的音频流**：`stream` 会转码为 192 kbps MP3 并在本地缓存；
- **小爱音箱**：在 [TrackFerry](https://github.com/madrays/trackferry)（让小爱音箱 / 小米音箱支持语音点歌的 Home Assistant 项目）里把本服务添加为 Subsonic 音源，然后让小爱放一首歌：TrackFerry 会通过本服务搜索 B 站并把 MP3 推送到音箱。详见 [小爱音箱示例](docs/DEPLOYMENT.md#xiaomi--xiaoai-speaker-example)。

这两部分互相独立：对网页播放器用户来说 Subsonic 是可选的，对 Subsonic 客户端来说网页播放器也是可选的。

### 4. 数据留在你自己的机器上

没有账号体系、没有统计埋点、没有云端上传。B 站登录 Cookie、Subsonic 凭据、缓存和歌词缓存都保存在本地 `DATA_DIR`；歌单、播放记录、队列、音量和外观设置保存在浏览器的本地存储里。服务端只会访问搜索、音频、封面和歌词所必需的上游服务。

### 5. 部署简单，代码可读

- 单个 Node.js 进程 + 静态前端文件，没有前端构建步骤；
- 没有 npm 运行时依赖；
- 提供 `Dockerfile` 和 `compose.yaml` 用于容器部署；
- 内置单元测试和在线回归脚本；
- 源码是纯 JavaScript 和 CSS，搜索排序、音频选择、歌词与界面逻辑都可以直接读。

## 它不是什么

- **不是付费内容破解工具。** 不会绕过付费墙、充电专属视频、会员限制或 DRM。
- **不是离线曲库管理器。** 它只为回退 / Subsonic 兼容做必要的缓存，不会在磁盘上建立永久音乐收藏。
- **不是完整的 Subsonic 服务器。** 它只是 B 站搜索与播放的只读小桥；不管理本地曲库、歌单或用户账号，这些需求请用 Navidrome 之类的项目。
- **不保证永远不受上游变化影响。** B 站可能调整 API 或登录规则；届时请更新版本，或在 `/service` 重新登录。

## 环境要求

- Node.js `>= 22.15.0`
- `ffmpeg` —— 用于 192 kbps MP3 回退和 Subsonic 串流
- 一个 B 站账号，用于正常的搜索和音频访问（在 `/service` 扫码登录）

## 快速开始

### 推荐：Docker Compose

```bash
git clone https://github.com/SayHell0W0rld/bilibili-music-player-subsonic.git
cd bilibili-music-player-subsonic
docker compose up -d --build
```

`http://127.0.0.1:3778/` 是播放器，`http://127.0.0.1:3778/service` 用于扫码登录和查看服务状态。

**为什么推荐这种方式**（笔记本、台式机、家用服务器或 NAS 都适用）：

- 镜像把 Node.js 运行时和 `ffmpeg` 固定在一起，MP3 回退和 Subsonic 串流开箱即用；
- 命名数据卷（`bili-music-data`，挂载到 `/data`）在重建容器后仍保留登录态、Subsonic 凭据和缓存；
- 端口默认只绑定 `127.0.0.1`，在你主动放开之前不会暴露到局域网或公网；
- 前端是静态文件，没有额外的构建步骤。

### Docker（不用 Compose）

```bash
docker build -t bilibili-music-player-subsonic .
docker run -d --name bilibili-music-player-subsonic \
  -p 127.0.0.1:3778:3778 \
  -v bili-music-data:/data \
  bilibili-music-player-subsonic
```

### 直接运行（Node.js）

```bash
# Linux / macOS
DATA_DIR=./data BIND_HOST=127.0.0.1 node server.mjs

# Windows PowerShell
$env:DATA_DIR = '.\data'
$env:BIND_HOST = '127.0.0.1'
node server.mjs
```

在 Windows 上，如果需要 MP3 回退或 Subsonic 串流，请把 `FFMPEG` 设为你的 `ffmpeg.exe` 路径。长期运行建议交给进程守护工具（systemd、Windows 服务包装器等），并显式设置 `DATA_DIR`、`FFMPEG` 和 `BIND_HOST`。

### 开放访问之前

- 把 `DATA_DIR`（容器内为 `/data`）放在持久化存储上，并把它当作敏感数据：不要提交、不要贴到 issue 里，也不要放进公开备份。
- 默认只绑定 `127.0.0.1`。如果要从手机、电视或其他电脑访问，请使用私有网络（WireGuard / Tailscale / 局域网）或带认证的反向代理，不要直接把 3778 端口暴露到公网。
- 反向代理、备份、升级与排障见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 配置

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3778` | HTTP 监听端口。 |
| `BIND_HOST` | `0.0.0.0` | 监听地址；放在本地反向代理后面时用 `127.0.0.1`。 |
| `DATA_DIR` | `/data` | 会话状态、配置、缓存与歌词缓存的存放位置。 |
| `FFMPEG` | `/usr/bin/ffmpeg` | `ffmpeg` 可执行文件路径。 |
| `CACHE_MAX_MB` | `500` | MP3 缓存上限（MB）。 |
| `SUBSONIC_USER` | `subsonic` | Subsonic 用户名。 |
| `SUBSONIC_PASS` | 自动生成 | Subsonic 密码；首次启动时生成并写入 `DATA_DIR/config.json`。 |

### 数据目录

`DATA_DIR` 会自动创建，里面是敏感的运行时数据，永远不要提交：

- `state.json` —— B 站登录 Cookie 与刷新令牌；
- `config.json` —— 自动生成的 Subsonic 凭据；
- `lyrics-cache.json` —— 歌词缓存；
- `cache/` —— 缓存的 192 kbps MP3 文件。

这些路径都已列入 `.gitignore`。

## 使用

1. 启动服务并打开 `/service`。
2. 点击 **生成登录二维码**，用 B 站手机 App 扫码。
3. 回到 `/` 搜索歌曲或歌手。结果可以直接播放、加入队列、喜欢或保存到歌单。
4. 点击当前播放的曲目进入“正在播放”，或使用纯享模式只显示歌词。
5. 点击右上角的主题按钮切换 **自动 → 浅色 → 深色**。

## API 概览

| 路由 | 说明 |
| --- | --- |
| `GET /health` | 服务状态、登录状态、缓存与运行时指标。 |
| `GET /api/search?q=...` | 使用面向歌曲的排序层搜索 B 站公开音频。 |
| `GET /api/audio-info?id=bili:BV...` | 读取音频质量信息；加 `&quality=aac` 查看 AAC 回退。 |
| `GET /api/stream?id=bili:BV...` | 播放选中的音频；支持 `Range`；加 `&quality=aac` 强制 AAC。 |
| `GET /api/lyrics?title=...&artist=...&duration=...` | 获取普通或同步歌词。可选 `providers=lrclib,qq,netease,lyricsovh`。 |
| `GET /api/cover?u=...` | 代理允许的上游域名的封面图片。 |
| `POST /login/qr`、`GET /login/poll?key=...` | `/service` 使用的 B 站扫码登录流程。 |
| `/rest/*` | 只读的 Subsonic 兼容接口：`ping`、`search3`、`stream`。 |

歌词源（可在播放器设置里调整优先级）：LRCLIB、QQ 音乐、网易云音乐、Lyrics.ovh。

## Subsonic 接口

- **Base URL**：`http://<host>:3778/rest`
- **用户名**：`SUBSONIC_USER`（默认 `subsonic`）
- **密码**：`SUBSONIC_PASS`，或首次启动时生成并写入 `DATA_DIR/config.json` 的值
- **接口**：`ping`、`search3`、`stream` —— 可带或不带 `.view` 后缀；响应均为 JSON
- **流格式**：用 `ffmpeg` 转码的 192 kbps MP3，缓存在 `DATA_DIR/cache`

```bash
curl "http://127.0.0.1:3778/rest/ping.view?u=subsonic&p=<password>&f=json"
curl "http://127.0.0.1:3778/rest/search3.view?u=subsonic&p=<password>&query=晴天&songCount=5&f=json"
```

认证同时支持 `u`/`p` 和标准的 `u`/`t`/`s` MD5 令牌方案。该接口是只读的：不提供歌单、记录播放（scrobble）或曲库管理。

### 小爱音箱示例

如果你有一台小米 / 小爱音箱，并且已经在用 Home Assistant 和 [TrackFerry](https://github.com/madrays/trackferry)，可以在 TrackFerry 里把本服务添加为 Subsonic 音源：

- Subsonic 地址：`http://<server>:3778/rest`
- 用户名/密码：从 `DATA_DIR/config.json` 读取

这样你让小爱放歌时，TrackFerry 会查询本服务，并把 MP3 结果串流给音箱。网页播放器不需要 Home Assistant、TrackFerry 或任何音箱。

## 验证情况

- **单元测试**：`node --test` 在 Node.js 22 上 7/7 通过 —— 覆盖歌名/歌手解析、歌手推断、噪声过滤、重复分组、多词覆盖率以及排序去重（`test/search.test.mjs`）。
- **浏览器回归**：在 Microsoft Edge 无头模式下以 1440×1000 和 390×844 两种尺寸、全程静音测试 —— 搜索、单曲播放、队列计数、歌词居中、手动滚动宽限期、自动回中、纯享歌词（桌面与手机）、主题切换（自动 / 浅色 / 深色）、服务页，且无运行时错误。
- **在线检查**：`scripts/search-live-regression.mjs` 覆盖热门、冷门、不存在、拼错和异常的查询；`scripts/lyrics-live-regression.mjs` 覆盖歌词源与歌词源切换。两者都需要已登录的实例。

上方截图截自 1440×1000 的实际运行界面。

## 测试

```bash
node --test
```

在线测试针对正在运行的实例（默认 `http://127.0.0.1:3778`；可设置 `BILI_MUSIC_BASE` 或把 Base URL 作为第一个参数）：

```bash
npm run test:live -- http://127.0.0.1:3778
npm run test:lyrics-live -- http://127.0.0.1:3778
```

## 项目结构

```text
server.mjs            HTTP 服务、B 站会话、音频解析以及 Subsonic 适配
search.mjs            B 站搜索、解析、排序与去重规则
public/               静态网页播放器与服务页（无构建步骤）
public/app.js         播放器状态、队列、歌单、歌词与主题逻辑
public/app.css        响应式布局与深浅主题
public/index.html     播放器页面
public/service.html   扫码登录与运行状态页
scripts/              在线回归脚本
test/                 单元测试
docs/                 部署说明与运行截图
compose.yaml          推荐的 Docker Compose 部署
Dockerfile            容器镜像定义
qrcode.min.js         内置的 QRCode.js（MIT，见 THIRD-PARTY-NOTICES.md）
```

## 仓库文档

- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) —— 部署、反向代理、备份与升级说明
- [CONTRIBUTING.md](CONTRIBUTING.md) —— 开发环境与贡献规则
- [SECURITY.md](SECURITY.md) —— 敏感数据与漏洞报告
- [CHANGELOG.md](CHANGELOG.md) —— 更新记录

## 许可证

MIT —— 见 `LICENSE` 与 `THIRD-PARTY-NOTICES.md`。
