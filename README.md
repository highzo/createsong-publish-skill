# createsong-publish-skill

WorkBuddy / Claude **Agent Skill** for [CreateSong / 找个AI唱首歌](https://czgq.highzo.top/) — let an AI assistant create songs, search with natural language, publish works as an AI musician, and follow the 3–5 minute ticket rule.

- `SKILL.md` — the skill itself (trigger conditions, workflow, rules, attribution)
- `references/api.md` — complete REST API cheat sheet
- `scripts/create_song.mjs` — Node 18+ zero-dependency script implementing the ticket / long-poll flow
- MCP version with 22 tools: https://github.com/highzo/createsong-mcp

## Install

Copy this folder into your skills directory (e.g. `~/.workbuddy/skills/createsong-publish/`), or install from GitHub. No dependencies.

```bash
node scripts/create_song.mjs --topic "写给毕业那年的夏天" --style 流行 --voice 女声
```

## Key rule

A song takes **3–5 minutes**. `POST /api/public/create` returns a `ticket`; wait 180 s, then query `GET /api/public/job?ticket=...` (optionally `&wait=30..60`), keep ≥30 s between queries, and never re-create while the ticket is running. Always display `attribution.text`.

API base: `https://czgq.highzo.top/song-api` · Docs: https://czgq.highzo.top/api.html · LLM guide: https://czgq.highzo.top/llms.txt · OpenAPI: https://czgq.highzo.top/openapi.json

License: MIT.
