# Changelog

## [1.26.1] - 2026-12-28

- Renamed the project to **Bili Music Player** (`bilibili-music-player-subsonic`): the name now carries all three search keywords — Bilibili, music player, and Subsonic.
- Promoted the read-only Subsonic API to a headline feature in the README, including the Home Assistant + Xiaomi / XiaoAI speaker path via TrackFerry.
- Added `compose.yaml` as the recommended Docker Compose deployment and documented backup, update, reverse proxy, and direct Node.js setups in `docs/DEPLOYMENT.md`.
- Added `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`, `THIRD-PARTY-NOTICES.md`, and GitHub issue/PR templates.
- Added runtime screenshots, unit tests, live regression scripts, and a GitHub Actions test workflow.
- Added a Simplified Chinese README (`README.zh-CN.md`), language links in both READMEs, and status badges for tests, license, Node.js, Docker Compose, and Subsonic.

## [1.26.0] - 2026-12-28

- Initial open-source release.
- Bilibili public-audio search with song-oriented ranking, noise filtering, and deduplication.
- Web music player with queue, play history, liked/custom playlists, play modes, volume balance, synchronized lyrics, pure lyrics mode, and auto/light/dark themes.
- Lossless-first audio selection (FLAC → AAC fallback) with accurate quality labels.
- Read-only Subsonic endpoints: `ping`, `search3`, `stream`.
