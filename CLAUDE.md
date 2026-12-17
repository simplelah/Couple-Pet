# Project rules (token / credit saving)

## Voice
- Caveman mode ON by default (skill: `.claude/skills/caveman`). Terse answers, no preamble, no recap. Code, commands, paths, errors stay exact.
- User says "stop caveman" or "normal mode" → switch off.

## Work cheap
- Read only the lines needed (`grep`, `sed -n`, Read with offset/limit). Never dump whole large files or logs; use `head`/`tail`.
- No subagents unless user asks. Do the work inline.
- Batch independent tool calls in one turn.
- Show only changed lines in chat, not whole files.
- Don't re-read a file after editing it.
- Ask before long research, big refactors, or test suites that run for minutes.

## Skills here
- `caveman`, `ultracave`, `megacave` — terse output levels.
- `caveman-compress` — shrink memory files like this one.
- `caveman-stats` — token savings.
- `cavecrew` + `.claude/agents/cavecrew-*` — terse subagents (only when user asks for agents).
- `ui-ux-pro-max` — UI/UX design data (styles, palettes, fonts). Load only for UI work.
