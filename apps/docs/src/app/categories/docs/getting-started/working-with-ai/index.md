`ngx-vflow` ships its docs as an agent skill, in `node_modules/ngx-vflow/skills/ngx-vflow`: these guides, the examples
and the code of every demo, for the version you have installed. With it, a coding agent works from the docs instead of
from memory.

## Set up the skill

In the root of the project:

```bash
npx @vflow/cli agents
```

The command tells the agents where the skill is: it adds a short block to `AGENTS.md` (and to `CLAUDE.md` when the
project has one) and a small `SKILL.md` in `.claude/skills` and `.agents/skills`. That covers Claude Code, Codex,
Cursor and GitHub Copilot. Commit these files: they only point at `node_modules`, so they stay correct when you update
`ngx-vflow`. The details are in [CLI](/packages/cli).

## Use it

Ask the agent as usual, for example "add a flow with three connected nodes and a minimap". It finds the skill by the
description, reads the page about the topic and writes 3.0 code.

If the agent still writes `nodeHtml`, `<handle>` or imports from `d3-*`, it did not read the skill: ask it to read
`node_modules/ngx-vflow/skills/ngx-vflow/SKILL.md` first. The same path works for an agent that the command does not
set up.

## Migrating from 2.x

The skill includes the [migration guide](/docs/getting-started/migration). Ask the agent to migrate the project to
vflow 3 by following it, and review the result page by page: the guide lists every breaking change, so the agent
does not have to guess.
