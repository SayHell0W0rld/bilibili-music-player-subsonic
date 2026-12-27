# Deployment guide

This document covers the recommended way to host Bili Music Player and the common operational tasks around it.

## Recommended setup

For most users running on a laptop, desktop, home server, or NAS, use **Docker Compose with a named volume**. Clone the repository and start it:

```bash
git clone https://github.com/SayHell0W0rld/bilibili-music-player-subsonic.git
cd bilibili-music-player-subsonic
docker compose up -d --build
```

The bundled [`compose.yaml`](../compose.yaml) builds the image from the repository, publishes `127.0.0.1:3778` on the host, and keeps `/data` in the named volume `bili-music-data`. It is equivalent to:

```bash
docker build -t bilibili-music-player-subsonic .
docker run -d --name bilibili-music-player-subsonic \
  -p 127.0.0.1:3778:3778 \
  -v bili-music-data:/data \
  bilibili-music-player-subsonic
```

Why this is the default recommendation:

- the image pins the Node.js runtime alongside `ffmpeg`, which is needed for MP3 fallback and Subsonic streaming;
- the named volume keeps login state, credentials, and caches across container rebuilds;
- the port is bound to `127.0.0.1` only, so nothing is exposed to the LAN or internet until you decide to;
- the web frontend is static and needs no separate build step.

Open `http://127.0.0.1:3778/` after the container is healthy, then finish Bilibili QR login on `http://127.0.0.1:3778/service`.

If port `3778` is already in use, change the host side of the mapping (for example `"127.0.0.1:3780:3778"` in `compose.yaml`, or `-p 127.0.0.1:3780:3778` with `docker run`).

## Data and persistence

The container stores everything under `/data` (configured by `DATA_DIR`):

| Path | Purpose |
| --- | --- |
| `state.json` | Bilibili login cookies and refresh token. **Sensitive.** |
| `config.json` | Generated Subsonic username/password. **Sensitive.** |
| `lyrics-cache.json` | Cached lyrics data. |
| `cache/` | Cached 192 kbps MP3 files. |

Keep the volume mounted at `/data` and do not put it in a public repository or shared folder.

### Backup

Stop the container before copying the data directory, or copy the whole volume while it is not being written:

```bash
docker compose stop        # or: docker stop bilibili-music-player-subsonic
docker run --rm -v bili-music-data:/data -v "$PWD:/backup" alpine \
  tar czf /backup/bili-music-data-backup.tar.gz -C /data .
docker compose start       # or: docker start bilibili-music-player-subsonic
```

A backup contains login cookies and the Subsonic password — store it as a secret.

## Network exposure

The default command binds only to `127.0.0.1` on the host. To access the service from a phone, TV, or another computer:

1. Prefer a private network such as WireGuard/Tailscale or a LAN-only address, **or**
2. Put an authenticated reverse proxy in front of `127.0.0.1:3778`.

Example Caddy site block (add your own authentication/access control if the host is reachable from untrusted networks):

```caddy
music.example.internal {
  reverse_proxy 127.0.0.1:3778
}
```

Do not publish port 3778 directly to the internet: `/service` manages a Bilibili login session, and `/health` exposes runtime information.

## Direct Node.js deployment

Requirements: Node.js 22.15+ and ffmpeg.

```bash
DATA_DIR=/srv/bili-music/data \
BIND_HOST=127.0.0.1 \
FFMPEG=/usr/bin/ffmpeg \
node server.mjs
```

Run it under a supervisor such as systemd (Linux) or a Windows service wrapper. Example systemd unit:

```ini
[Unit]
Description=Bili Music Player
After=network-online.target

[Service]
WorkingDirectory=/opt/bilibili-music-player-subsonic
Environment=DATA_DIR=/srv/bili-music/data
Environment=BIND_HOST=127.0.0.1
Environment=FFMPEG=/usr/bin/ffmpeg
ExecStart=/usr/bin/node server.mjs
Restart=on-failure
User=bili-music

[Install]
WantedBy=multi-user.target
```

## Updating

1. Back up `DATA_DIR` as described above.
2. Fetch the new source or rebuild the image.
3. Recreate the container with the **same** data volume and port mapping.

With Compose:

```bash
git pull
docker compose up -d --build
```

With plain Docker:

```bash
docker build -t bilibili-music-player-subsonic .
docker rm -f bilibili-music-player-subsonic
docker run -d --name bilibili-music-player-subsonic \
  -p 127.0.0.1:3778:3778 \
  -v bili-music-data:/data \
  bilibili-music-player-subsonic
```

Check `/health` and the player after each update. If the Bilibili login was invalidated, open `/service` and scan the QR code again.

## Xiaomi / XiaoAI speaker example

The read-only Subsonic endpoints can act as a Bilibili music source for a Xiaomi / XiaoAI smart speaker (小米音箱 / 小爱音箱) through Home Assistant and [TrackFerry](https://github.com/madrays/trackferry):

- Subsonic base URL: `http://<server>:3778/rest`
- Username/password: read from `DATA_DIR/config.json`
- Supported endpoints: `ping`, `search3`, `stream` (192 kbps MP3 cache)

Add the service as a Subsonic source in TrackFerry, then ask the speaker to play a song. TrackFerry queries this service, gets the Bilibili result through `search3`, and streams it with `stream`.

The web player does not require Home Assistant, TrackFerry, or a speaker; this is an optional integration path.

## Troubleshooting

- **Logged out / search fails after a long time**: open `/service` and refresh the QR login.
- **MP3 fallback or Subsonic stream fails**: confirm `ffmpeg` is installed inside the container or that `FFMPEG` points to a working binary.
- **Port already in use**: set a different host port mapping (for example `-p 127.0.0.1:3780:3778`).
- **Can't reach from another device**: verify `BIND_HOST`/port mapping and your LAN/firewall rules; prefer a private network or authenticated reverse proxy.
- **Quality looks lower than expected**: Bilibili may not expose FLAC for every video/account; the player label reports the actual selected codec and bit rate.
- **Container logs**: `docker compose logs -f` (or `docker logs bilibili-music-player-subsonic`).
