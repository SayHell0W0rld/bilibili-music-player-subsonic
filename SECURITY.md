# Security policy

## Reporting a vulnerability

Please do **not** open a public issue containing secrets or exploitable details. Use GitHub's private vulnerability reporting / Security Advisory feature for this repository if available, or contact the maintainer privately through GitHub.

Include:

- a short description and impact;
- steps to reproduce, using non-sensitive sample data;
- affected version/commit;
- any suggested fix, if you have one.

## Sensitive data

The following must never be posted in issues, pull requests, screenshots, or logs:

- Bilibili cookies, `SESSDATA`, refresh tokens, or `DATA_DIR/state.json`;
- `DATA_DIR/config.json` or Subsonic passwords;
- private IP addresses, machine hostnames, tunnel tokens, or personal file paths;
- screenshots showing a logged-in account name or personal playlist.

If you accidentally expose a credential, revoke/refresh it immediately (for Bilibili, log in again via `/service`; for Subsonic, change the generated password and restart).

## Scope

In scope: authentication and Subsonic auth handling, cover proxy/SSRF behavior, path traversal, secret leakage, and denial-of-service issues in the server. General Bilibili API changes and upstream service outages are not security vulnerabilities, but are welcome as normal bug reports.
