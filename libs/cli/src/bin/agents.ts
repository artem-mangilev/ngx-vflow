import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';

/** The skill ngx-vflow ships, matching the installed version. */
export const SKILL = 'node_modules/ngx-vflow/skills/ngx-vflow/SKILL.md';

const START = '<!-- vflow:start -->';
const END = '<!-- vflow:end -->';

export const block = (skill = SKILL) => `${START}
## ngx-vflow

Before writing or changing code that uses \`ngx-vflow\` or \`@vflow/*\`, read \`${skill}\` and the references it
points to. They match the installed version: prefer them over what you remember, v3 changed most of the v2 API.
${END}`;

/**
 * A project skill that only points at the shipped one, so it never goes stale when ngx-vflow is updated. The
 * description is the one of libs/ngx-vflow/agent-skill.md; agents.spec.ts keeps them equal.
 */
export const stub = (skill = SKILL) => `---
name: ngx-vflow
description: Builds node-based UIs in Angular with ngx-vflow 3 (flows, nodes, edges, handles, connections, viewport, minimap, @vflow/ui). Use whenever code imports from 'ngx-vflow' or '@vflow/*', or the task is a graph editor, workflow builder or diagram in Angular.
---

Read \`${skill}\` from the project root and follow it. Its links are relative to that file.
`;

/** Whether `text` is a stub this command wrote, for any path of the skill. */
const isStub = (text: string) => text === stub(text.match(/^Read `(.+)` from the project root/m)?.[1]);

/**
 * The installed skill, relative to `root`: in its node_modules, else in the nearest package below it, since pnpm
 * installs a dependency only in the workspace package that declares it. Undefined when ngx-vflow is not installed.
 */
export function findSkill(root: string): string | undefined {
  let dirs = [''];
  for (let depth = 0; depth <= 3 && dirs.length; depth++) {
    const found = dirs.map((dir) => posix.join(dir, SKILL)).find((path) => existsSync(join(root, path)));
    if (found) return found;
    dirs = dirs.flatMap((dir) =>
      readdirSync(join(root, dir), { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && entry.name !== 'node_modules' && !entry.name.startsWith('.'))
        .map((entry) => posix.join(dir, entry.name))
        .sort(),
    );
  }
  return undefined;
}

/**
 * `text` with the last complete vflow block replaced, or with the block appended when it has none. A start marker
 * without an end after it is the application's text: nothing between it and a later block is removed.
 */
export function withBlock(text: string, skill = SKILL): string {
  for (let start = text.lastIndexOf(START); start !== -1; start = start ? text.lastIndexOf(START, start - 1) : -1) {
    const end = text.indexOf(END, start);
    if (end !== -1) return text.slice(0, start) + block(skill) + text.slice(end + END.length);
  }
  return text.trim() ? `${text.trimEnd()}\n\n${block(skill)}\n` : `${block(skill)}\n`;
}

/**
 * `npx @vflow/cli agents`: points the coding agents of the project at the skill in node_modules. Writes the block to
 * AGENTS.md, to an existing CLAUDE.md that does not import AGENTS.md, and a stub skill to .claude/skills and
 * .agents/skills. Returns what changed as `CREATE <path>` and `UPDATE <path>` lines, the way `ui` reports, and a
 * `KEEP <path>` line for a skill file that is not the stub, which it leaves as the application edited it.
 */
export function writeAgentFiles(root: string, skill = SKILL): string[] {
  if (!existsSync(join(root, 'package.json'))) {
    throw new Error('No package.json here: run the command in the root of the project.');
  }
  const changed: string[] = [];
  const write = (path: string, next: (text: string) => string) => {
    const file = join(root, path);
    const exists = existsSync(file);
    const text = exists ? readFileSync(file, 'utf-8') : '';
    const result = next(text);
    if (result === text) return;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, result);
    changed.push(`${exists ? 'UPDATE' : 'CREATE'} ${path}`);
  };

  write('AGENTS.md', (text) => withBlock(text, skill));
  // Claude Code reads AGENTS.md only when the project has no CLAUDE.md, so a CLAUDE.md needs the block too.
  const claude = join(root, 'CLAUDE.md');
  if (existsSync(claude) && !/^@AGENTS\.md\s*$/m.test(readFileSync(claude, 'utf-8')))
    write('CLAUDE.md', (text) => withBlock(text, skill));
  // Claude Code reads .claude/skills only, Codex .agents/skills only; Cursor and Copilot read both.
  for (const path of ['.claude/skills/ngx-vflow/SKILL.md', '.agents/skills/ngx-vflow/SKILL.md']) {
    const file = join(root, path);
    if (existsSync(file) && !isStub(readFileSync(file, 'utf-8'))) changed.push(`KEEP ${path}`);
    else write(path, () => stub(skill));
  }
  return changed;
}
