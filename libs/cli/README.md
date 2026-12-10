# @vflow/cli

Copies the [ngx-vflow](https://github.com/artem-mangilev/ngx-vflow) UI parts and their tokens into your workspace,
in the way of shadcn/ui: the code becomes yours to edit. Runs in Angular CLI and Nx workspaces.

## `ui`

Requires Tailwind CSS v4 in the application. In the root of the workspace:

```bash
npx @vflow/cli ui
```

`ui` adds what is missing:

- `ngx-vflow` in `package.json`;
- the tokens (`vflow-ui.css`) next to the global stylesheet of an application, imported after Tailwind;
- the parts as `@vflow/ui`: an Nx library or, in Angular CLI, a tsconfig path. The first run asks for the folder and
  the import alias; a later run finds the parts through that tsconfig path, so nothing else is stored.

Run it again with a newer version to update: new parts are added and the files you have not changed are updated;
a file you changed is kept and named. `--diff` shows what an update would change without writing, `--overwrite`
replaces your changed files too. Run it with `--project` to add the tokens to another application.

Nothing in your application imports `@vflow/cli`: the parts and the tokens are copied. Installed in the workspace,
the same command is a generator: `ng g @vflow/cli:ui` or `nx g @vflow/cli:ui`.

## `agents`

```bash
npx @vflow/cli agents
```

`ngx-vflow` ships its docs as an agent skill. `agents` writes a short block in `AGENTS.md` (and in `CLAUDE.md` when the
project has one) and a stub skill in `.claude/skills` and `.agents/skills` that point the coding agents at it. The files
name a path and hold no docs, so they stay correct when `ngx-vflow` is updated.

See the [CLI](https://www.ngx-vflow.org/packages/cli) page for every option.
