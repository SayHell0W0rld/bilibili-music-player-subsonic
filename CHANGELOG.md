# Changelog

## [1.26.1] - 2026-12-28

- Renamed the project to **Bili Music Player** (`bilibili-music-player`) to reflect that the web player is the primary product; Subsonic remains an optional adapter.
- Rewrote the README with a player-first introduction, screenshots, verification details, deployment guidance, and limitations.
- Added deployment, contributing, security, changelog, and GitHub issue/PR template documents.

## [1.26.0] - 2026-12-28

- Initial open-source release.
- Bilibili public-audio search with song-oriented ranking, noise filtering, and deduplication.
- Web music player with queue, play history, liked/custom playlists, play modes, volume balance, synchronized lyrics, pure lyrics mode, and auto/light/dark themes.
- Lossless-first audio selection (FLAC → AAC fallback) with accurate quality labels.
- Optional read-only Subsonic endpoints: `ping`, `search3`, `stream`.
