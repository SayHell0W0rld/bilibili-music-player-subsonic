# Bili Music Subsonic

A self-hosted web music player for Bilibili public audio, with an optional read-only Subsonic-compatible API for existing clients.

> **Unofficial project.** Not affiliated with, endorsed by, or supported by Bilibili or Subsonic.
> It only resolves publicly playable videos and does not bypass paid content, charging-exclusive videos, membership restrictions, or DRM.
> Bilibili APIs and login rules can change at any time; use at your own risk and follow the platform's terms.

## Features

- **Bilibili public-audio search** with ranking, deduplication, and video/noise filtering.
- **Web music player**: play queue, play history, liked/custom playlists, order / repeat-all / repeat-one / shuffle modes, and volume balancing across differently mastered videos.
- **Audio quality**: prefers FLAC lossless DASH audio when available, then AAC, with automatic fallback when a lossless stream fails. The quality indicator reflects the stream actually selected.
- **Lyrics**: synchronized lyrics from LRCLIB, QQ Music, NetEase Cloud Music, and Lyrics.ovh, with configurable provider priority and enablement, manual timing offset, auto-follow, and a distraction-free pure lyrics mode.
- **Subsonic read-only adapter**: `ping`, `search3`, and `stream` endpoints backed by the same search and Bilibili audio resolution. Subsonic streams are converted to 192 kbps MP3 and cached.
- **Responsive UI** with a collapsible desktop sidebar, mobile layout, and an auto / light / dark theme button (auto follows the system color scheme).
- **Bilibili QR login** from the built-in `/service` page; cookies are refreshed automatically.
- No frontend build step and no npm runtime dependencies.

## Requirements

- Node.js `>= 22.15.0`
- `ffmpeg` (needed for 192 kbps MP3 fallback and Subsonic streaming)
- A Bilibili account for normal search and audio access (scan the QR code on `/service`)

## Quick start

### Docker

```bash
docker build -t bilibili-music-subsonic .
docker run -d --name bilibili-music-subsonic \
  -p 127.0.0.1:3778:3778 \
  -v bili-music-data:/data \
  bilibili-music-subsonic
```

Open `http://127.0.0.1:3778/` for the player and `http://127.0.0.1:3778/service` for login and service status.

### Direct

```bash
# Linux / macOS
DATA_DIR=./data BIND_HOST=127.0.0.1 node server.mjs

# Windows PowerShell
$env:DATA_DIR = '.\data'
$env:BIND_HOST = '127.0.0.1'
node server.mjs
```

For MP3 fallback/Subsonic streaming on Windows, also set `FFMPEG` to your `ffmpeg.exe` path.

## Configuration

All configuration is through environment variables:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3778` | HTTP listen port. |
| `BIND_HOST` | `0.0.0.0` | Bind address; use `127.0.0.1` behind a local reverse proxy. |
| `DATA_DIR` | `/data` | Directory for session state, config, caches, and lyrics cache. |
| `FFMPEG` | `/usr/bin/ffmpeg` | Path to the `ffmpeg` binary. |
| `CACHE_MAX_MB` | `500` | Maximum MP3 cache size in MB. |
| `SUBSONIC_USER` | `subsonic` | Subsonic username. |
| `SUBSONIC_PASS` | generated | Subsonic password; generated and saved to `DATA_DIR/config.json` on first start. |

### Data directory

`DATA_DIR` is created automatically and contains sensitive runtime data:

- `state.json` — Bilibili login cookies and refresh tokens; keep private.
- `config.json` — generated Subsonic credentials.
- `lyrics-cache.json` — cached lyrics.
- `cache/` — cached 192 kbps MP3 files.

Do not commit `data/` or any of these files. They are already listed in `.gitignore`.

## Usage notes

1. Start the server and open `/service`.
2. Click **生成登录二维码** and scan with the Bilibili mobile app.
3. Return to `/` and search for a song or artist. Search results can be played directly, added to the queue, or saved to a playlist.
4. Use the theme button in the top-right corner to cycle `Auto → Light → Dark`. Auto mode listens to `prefers-color-scheme`.

## API overview

| Route | Description |
| --- | --- |
| `GET /health` | Service status, login state, caches, and runtime metrics. |
| `GET /api/search?q=...` | Search Bilibili public audio. |
| `GET /api/audio-info?id=bili:BV...` | Resolve audio quality information; add `&quality=aac` to inspect the AAC fallback. |
| `GET /api/stream?id=bili:BV...` | Stream the selected audio; supports `Range`; add `&quality=aac` for AAC. |
| `GET /api/lyrics?title=...&artist=...&duration=...` | Fetch plain or synchronized lyrics. Optional `providers=lrclib,qq,netease,lyricsovh`. |
| `GET /api/cover?u=...` | Proxy a cover image from an allowed upstream host. |
| `POST /login/qr`, `GET /login/poll?key=...` | Bilibili QR login flow used by `/service`. |
| `/rest/*` | Subsonic-compatible read-only endpoints: `ping`, `search3`, `stream`. |

Subsonic authentication supports both `u`/`p` and the standard `u`/`t`/`s` MD5 scheme.

Example:

```bash
curl "http://127.0.0.1:3778/rest/ping.view?u=subsonic&p=<password>&f=json"
```

## Tests

```bash
node --test
```

Live tests run against a running instance (defaults to `http://127.0.0.1:3778`; set `BILI_MUSIC_BASE` or pass a base URL as the first argument):

```bash
npm run test:live -- http://127.0.0.1:3778
npm run test:lyrics-live -- http://127.0.0.1:3778
```

## Project layout

```text
server.mjs            HTTP server, Bilibili session, audio resolution, Subsonic adapter
search.mjs            Bilibili search, parsing, ranking, and dedupe rules
public/               Static web player and service pages (no build step)
public/app.js         Player state, queue, playlists, lyrics, and theme logic
public/app.css        Responsive layout and dark/light themes
public/service.html   QR login and runtime status page
scripts/              Live regression scripts
test/                 Unit tests
qrcode.min.js         Vendored QRCode.js (MIT, see THIRD-PARTY-NOTICES.md)
```

## License

MIT — see `LICENSE` and `THIRD-PARTY-NOTICES.md`.
