# Bili Music — a web music player for Bilibili public audio

Bili Music turns Bilibili's public audio catalogue into a full music player in your browser: one search box, a real play queue, playlists, play history, synchronized lyrics, lossless-first playback, and a distraction-free lyrics view. It runs as a single self-hosted web app on a laptop, desktop, or home server — no desktop client, no app install, and no local audio library needed.

For clients that already speak Subsonic, it also exposes a read-only Subsonic-compatible API. Subsonic support is optional: the web player does not depend on it and works on its own.

> **Not an official project.** Not affiliated with, endorsed by, or supported by Bilibili or Subsonic.
> It only resolves publicly playable videos and does not bypass paid content, charging-exclusive videos, membership restrictions, or DRM.
> Bilibili APIs and login rules can change at any time; use at your own risk and follow the platform's terms.

![Bili Music player](docs/screenshots/bili-readme-player-light.png)

![Bili Music pure lyrics mode](docs/screenshots/bili-readme-pure-lyrics.png)

## Why Bili Music

Bilibili hosts a huge amount of music, but its pages are built around video. Finding a song, keeping a queue, reading synchronized lyrics, balancing loudness between different videos, or simply leaving the screen on lyrics are not what a video page is designed for. Downloading and maintaining a local library solves that, but costs storage, acquisition time, and metadata maintenance.

Bili Music takes a different route: **search Bilibili public audio and play it like music, immediately.**

### 1. Search that is tuned for songs, not video clips

A raw Bilibili search is a list of videos. Bili Music adds a song-oriented layer in `search.mjs`:

- normalizes song title and artist signals, including quoted titles and artist hints;
- reads peer-video evidence so the same song's artist can converge across uploads;
- filters tutorials, vlogs, compilations, and other video noise;
- dedupes multiple covers of the same song per title key;
- keeps multi-token coverage strict enough to avoid unrelated “partial matches”.

The ranking and noise rules are covered by unit tests in `test/search.test.mjs`, and the live regression list in `scripts/search-live-regression.mjs` includes popular songs, obscure songs, song titles that are common words, missing songs, misspelled queries, and bad input.

### 2. Real music-player controls

The player is not a thin video wrapper. It includes:

- **Queue** with per-item removal and clear, separate from play history;
- **Playlists** — a built-in liked list and custom saved lists;
- **Play modes** — order, repeat all, repeat one, shuffle;
- **Volume balance** across videos with different loudness, with a disable switch;
- **Synchronized lyrics** with auto-follow, manual scroll grace period, timing offset, and a full-screen **pure lyrics mode**;
- **Lossless-first audio** — FLAC DASH audio when available, then AAC, with an automatic fallback when the lossless direct stream fails;
- **Quality label** — the UI reports the codec and bit rate actually selected (for example `FLAC 无损 2866 kbps` or `AAC-LC 210 kbps`), not a generic “HQ” badge;
- **Themes** — auto / light / dark, with auto following the system color scheme;
- **Responsive layout** — collapsible desktop sidebar and a dedicated mobile layout.

### 3. Your data stays on your machine

There is no account system, no analytics, and no cloud upload. Bilibili login cookies, Subsonic credentials, caches, and lyrics cache are kept in a local `DATA_DIR`; playlists, history, queue, volume, and appearance settings live in the browser's local storage. The server only talks to the upstream services needed for search, audio, covers, and lyrics.

### 4. It fits beside what you already use

If you already have a Subsonic client (for example a home media server or TV client), Bili Music can serve as a read-only Subsonic source: `ping`, `search3`, and `stream`. Subsonic streams are converted to 192 kbps MP3 and cached. If you don't use Subsonic, ignore it — the web player has the complete player experience on its own.

**Works with Home Assistant + Xiaomi / XiaoAI speakers too.** If you already run a Xiaomi / XiaoAI smart speaker (小米音箱 / 小爱音箱) through Home Assistant and TrackFerry, point TrackFerry at this service's Subsonic endpoint: it can search Bilibili and stream the result to the speaker for voice playback. The web player remains fully usable without Home Assistant, TrackFerry, or a speaker.

### 5. Easy to run and inspect

- One Node.js process, static frontend files, no frontend build step;
- no npm runtime dependencies;
- one `Dockerfile` for container deployment;
- unit tests and live regression scripts included;
- source is plain JavaScript and CSS, so you can read exactly how search ranking, audio selection, lyrics, and the UI work.

## What it is not

- **Not a paid-content workaround.** It does not bypass paywalls, charging-exclusive videos, membership restrictions, or DRM.
- **Not an offline library manager.** It streams and caches only what is needed for fallback/Subsonic compatibility; it does not build a permanent music collection on disk.
- **Not a Subsonic replacement.** If you already have a large local music library, a library player remains the right tool for that; Bili Music is for Bilibili public audio and can optionally feed Subsonic clients.
- **Not guaranteed against upstream changes.** Bilibili can change its API or login rules; when that happens, update or log in again on `/service`.

## Requirements

- Node.js `>= 22.15.0`
- `ffmpeg` — needed for 192 kbps MP3 fallback and Subsonic streaming
- A Bilibili account for normal search and audio access (scan the QR code on `/service`)

## Quick start

### Docker

```bash
docker build -t bilibili-music-player .
docker run -d --name bilibili-music-player \
  -p 127.0.0.1:3778:3778 \
  -v bili-music-data:/data \
  bilibili-music-player
```

Open `http://127.0.0.1:3778/` for the player and `http://127.0.0.1:3778/service` for login and service status.

### Recommended deployment

For a home server or NAS, **Docker with a named data volume is the recommended default**: it pins the Node and ffmpeg runtime together and survives container recreation.

- Keep `DATA_DIR` (`/data` inside the container) on persistent storage; it holds the Bilibili login state, generated Subsonic credentials, and caches.
- Bind the port to `127.0.0.1` by default. If you need access from other devices, put an authenticated reverse proxy in front of it instead of exposing port `3778` directly to the public internet.
- Treat `DATA_DIR` as sensitive: never commit it, paste its contents into issues, or include it in public backups.
- For a direct Node install, run it under a process supervisor (systemd, a Windows service wrapper, or similar) and set `DATA_DIR`, `FFMPEG`, and `BIND_HOST` explicitly.
- See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for reverse proxy, updating, backup, and troubleshooting notes.

### Direct

```bash
# Linux / macOS
DATA_DIR=./data BIND_HOST=127.0.0.1 node server.mjs

# Windows PowerShell
$env:DATA_DIR = '.\data'
$env:BIND_HOST = '127.0.0.1'
node server.mjs
```

On Windows, set `FFMPEG` to your `ffmpeg.exe` path if you need MP3 fallback or Subsonic streaming.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3778` | HTTP listen port. |
| `BIND_HOST` | `0.0.0.0` | Bind address; use `127.0.0.1` behind a local reverse proxy. |
| `DATA_DIR` | `/data` | Where session state, config, caches, and lyrics cache are kept. |
| `FFMPEG` | `/usr/bin/ffmpeg` | Path to the `ffmpeg` binary. |
| `CACHE_MAX_MB` | `500` | Maximum MP3 cache size in MB. |
| `SUBSONIC_USER` | `subsonic` | Subsonic username. |
| `SUBSONIC_PASS` | generated | Subsonic password; generated and saved to `DATA_DIR/config.json` on first start. |

### Data directory

`DATA_DIR` is created automatically. It holds sensitive runtime data and should never be committed:

- `state.json` — Bilibili login cookies and refresh tokens;
- `config.json` — generated Subsonic credentials;
- `lyrics-cache.json` — cached lyrics;
- `cache/` — cached 192 kbps MP3 files.

These paths are listed in `.gitignore`.

## Usage

1. Start the server and open `/service`.
2. Click **生成登录二维码** and scan with the Bilibili mobile app.
3. Return to `/` and search for a song or artist. Results can be played directly, added to the queue, liked, or saved to a playlist.
4. Click the currently playing track to open Now Playing, or use the pure mode button for a lyric-only view.
5. Click the theme button in the top-right corner to cycle **Auto → Light → Dark**.

## API overview

| Route | Description |
| --- | --- |
| `GET /health` | Service status, login state, caches, and runtime metrics. |
| `GET /api/search?q=...` | Search Bilibili public audio using the song-oriented ranking layer. |
| `GET /api/audio-info?id=bili:BV...` | Read audio quality information; add `&quality=aac` to inspect the AAC fallback. |
| `GET /api/stream?id=bili:BV...` | Stream the selected audio; supports `Range`; add `&quality=aac` for AAC. |
| `GET /api/lyrics?title=...&artist=...&duration=...` | Fetch plain or synchronized lyrics. Optional `providers=lrclib,qq,netease,lyricsovh`. |
| `GET /api/cover?u=...` | Proxy a cover image from an allowed upstream host. |
| `POST /login/qr`, `GET /login/poll?key=...` | Bilibili QR login flow used by `/service`. |
| `/rest/*` | Optional Subsonic-compatible read-only endpoints: `ping`, `search3`, `stream`. |

Lyrics providers (priority configurable in the player settings): LRCLIB, QQ Music, NetEase Cloud Music, and Lyrics.ovh.

Subsonic authentication supports both `u`/`p` and the standard `u`/`t`/`s` MD5 scheme:

```bash
curl "http://127.0.0.1:3778/rest/ping.view?u=subsonic&p=<password>&f=json"
```

## Verification

- **Unit tests**: `node --test` passes 7/7 on Node.js 22 — title/artist parsing, artist inference, noise filtering, duplicate grouping, multi-token coverage, and ranking/dedupe (`test/search.test.mjs`).
- **Browser regression**: checked in Microsoft Edge headless at 1440×1000 and 390×844 with audio muted — search, single-track play, queue count, lyrics centering, manual scroll grace period, automatic recentering, pure lyrics mode (desktop and mobile), theme cycling (auto / light / dark), service page, and no runtime errors.
- **Live checks**: `scripts/search-live-regression.mjs` covers popular, obscure, missing, misspelled, and malformed queries; `scripts/lyrics-live-regression.mjs` covers lyrics sources and provider switches. Both require a logged-in instance.

The screenshots above are captured from the running app at 1440×1000.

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
server.mjs            HTTP server, Bilibili session, audio resolution, optional Subsonic adapter
search.mjs            Bilibili search, parsing, ranking, and dedupe rules
public/               Static web player and service pages (no build step)
public/app.js         Player state, queue, playlists, lyrics, and theme logic
public/app.css        Responsive layout and dark/light themes
public/index.html     Player page
public/service.html   QR login and runtime status page
scripts/              Live regression scripts
test/                 Unit tests
docs/                 Deployment notes and screenshots from the running app
qrcode.min.js         Vendored QRCode.js (MIT, see THIRD-PARTY-NOTICES.md)
```

## Repository documents

- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — deployment, reverse proxy, backup, and upgrade notes
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and contribution rules
- [SECURITY.md](SECURITY.md) — sensitive data and vulnerability reporting
- [CHANGELOG.md](CHANGELOG.md) — release history

## License

MIT — see `LICENSE` and `THIRD-PARTY-NOTICES.md`.
