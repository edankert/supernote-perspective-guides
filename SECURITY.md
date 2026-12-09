---
type: security
id: SECURITY
status: active
owner: group:maintainers
created: 2026-01-26
updated: 2026-12-09
tags: [security]
---

# Security

The plugin runs on the user's Supernote with access to the open note. It declares no permissions in `PluginConfig.json` (no file write, no internet), and it only adds shapes to the current page. Keep it that way unless a feature needs more, and record that need in a `RISK-*` note.

Guidelines:
- Do not commit secrets, credentials, or proprietary tool binaries.
- Treat build outputs and logs as generated artifacts; keep them out of version control.
- Avoid embedding absolute internal paths into documentation; prefer environment variables or repo-relative paths.
