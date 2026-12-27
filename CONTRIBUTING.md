# Contributing

Thanks for helping improve Bili Music Player!

## Before you start

- Read `README.md` and `docs/DEPLOYMENT.md`.
- Search existing issues and pull requests first.
- Keep changes focused; one logical change per pull request.
- Never include Bilibili cookies, `DATA_DIR/state.json`, `DATA_DIR/config.json`, Subsonic passwords, private IPs, or personal media lists in code, screenshots, logs, or issues.

## Development setup

Requirements: Node.js `>= 22.15.0` and `ffmpeg` for MP3 fallback/Subsonic tests.

```bash
node --test
node server.mjs
```

For a local data directory:

```bash
DATA_DIR=./data BIND_HOST=127.0.0.1 node server.mjs
```

The frontend is plain HTML/CSS/JS with no build step. Use the browser's developer tools to inspect layout and theme changes.

## Good areas to contribute

- Song search ranking, title/artist parsing, and noise filtering (add unit tests in `test/search.test.mjs`).
- Player keyboard access, queue/playlist workflows, and responsive layout.
- Lyrics provider adapters and timing/offset edge cases.
- Docker/deployment ergonomics and documentation.
- Optional Subsonic compatibility fixes.

## Pull request expectations

- Describe what changed and why.
- Include tests for search/ranking or other non-trivial behavior changes.
- Do not claim a fix without running the relevant check (`node --test`, live regression, or a browser test).
- Do not bump unrelated files or reformat the whole repository.
- Screenshots are welcome for UI changes; remove personal account names and private information first.

## License

By contributing, you agree that your contributions are licensed under the MIT License in this repository.
