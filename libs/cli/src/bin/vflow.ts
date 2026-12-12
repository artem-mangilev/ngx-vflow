#!/usr/bin/env node
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findSkill, SKILL, writeAgentFiles } from './agents';
import { parseOptions, USAGE } from './options';

/**
 * `npx @vflow/cli agents` points the coding agents of the project at the skill ngx-vflow ships; see agents.ts.
 *
 * `npx @vflow/cli ui`: the `ui` generator without installing @vflow/cli in the workspace. It runs on the files of the
 * current directory as `nx g` does, in Nx mode where `nx.json` exists and in Angular CLI mode otherwise.
 */
async function main(argv: string[]): Promise<void> {
  const [command, ...rest] = argv;
  if (command === 'agents' && rest.length === 0) {
    const root = process.cwd();
    const skill = findSkill(root);
    const changed = writeAgentFiles(root, skill);
    console.log(changed.length ? changed.join('\n') : 'Nothing to change.');
    if (changed.some((line) => line.startsWith('KEEP '))) {
      console.log('\nA kept skill file is not the stub this version writes: delete it to get the stub again.');
    }
    if (!skill) {
      console.log(`\n${SKILL} is not installed yet: install ngx-vflow 3 or later, the files point at it.`);
    }
    return;
  }
  if (command !== 'ui') {
    console.log(USAGE);
    process.exitCode = command === undefined || command === '--help' || command === '-h' ? 0 : 1;
    return;
  }

  const root = process.cwd();
  const nx = existsSync(join(root, 'nx.json'));
  if (!nx && !existsSync(join(root, 'angular.json'))) {
    throw new Error('No angular.json or nx.json here: run the command in the root of the workspace.');
  }

  // Nx keeps a file index in .nx/workspace-data, which an Angular CLI workspace has no use for. It reads the folder
  // when its modules load, so it is set first and Nx is loaded after it.
  const data = nx || process.env['NX_WORKSPACE_DATA_DIRECTORY'] ? undefined : mkdtempSync(join(tmpdir(), 'vflow-cli-'));
  if (data) process.env['NX_WORKSPACE_DATA_DIRECTORY'] = data;
  try {
    const { FsTree, flushChanges, printChanges } = await import('nx/src/generators/tree');
    const { uiGenerator } = await import('../generators/ui/generator');
    const tree = new FsTree(root, false);
    const task = await uiGenerator(tree, { ...parseOptions(rest), angularCli: !nx });
    const changes = tree.listChanges();
    printChanges(changes);
    flushChanges(root, changes);
    await task?.();
  } finally {
    if (data) rmSync(data, { recursive: true, force: true });
  }
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
