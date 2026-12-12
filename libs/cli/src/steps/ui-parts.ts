import { type GeneratorCallback, joinPathFragments, logger, readNxJson, type Tree } from '@nx/devkit';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';
import { parse } from 'jsonc-parser';
import {
  chooseUiInstall,
  findInstalledUi,
  workspaceDirectory,
  readTsConfigPaths,
  rootTsConfig,
  type UiInstall,
} from '../utils/install';
import { setJsoncValue } from '../utils/jsonc';
import { type CopyResult, syncCopiedFile, type UpdateOptions } from '../utils/updates';

/** Root of every copied file; their paths under it are the keys of the released hashes. */
const TEMPLATES = join(__dirname, 'templates');
/** Templates of the whole set, copied from libs/ui by `ui:sync-cli`. */
const FILES = join(TEMPLATES, 'ui');
/** File names of the parts, by which a later run recognizes an installed set. */
const PART_FILES = readdirSync(join(FILES, 'src', 'lib')).map((file) => file.replace(/\.template$/, ''));

export interface UiPartsOptions extends UpdateOptions {
  /** Directory of the parts on the first run, or the installed set to update when there are several. */
  directory?: string;
  /** Import alias of the parts on the first run; skips its question. */
  importAlias?: string;
  /** Set by the Angular CLI schematic: paths go to the root tsconfig instead of an Nx library. */
  angularCli?: boolean;
}

/**
 * Step: copies the vflow UI parts into the workspace, like spartan's `ui` but as one set: the parts are one design
 * system in a handful of small files, so there is nothing to choose. The first run creates an Nx library or, in
 * Angular CLI, a tsconfig path. A later run, for example after an update of @vflow/cli, finds the set through that
 * path, adds the files that are missing and updates the ones the application has not changed; an edited file is
 * kept unless `--overwrite` asks otherwise. Nothing else is stored.
 */
export async function ensureUiParts(
  tree: Tree,
  options: UiPartsOptions = {},
  results = new Map<string, CopyResult>(),
): Promise<GeneratorCallback | undefined> {
  const angularCli = options.angularCli ?? false;
  const installs = findInstalledUi(tree, PART_FILES);
  const wanted = options.directory && workspaceDirectory(options.directory);
  let install = wanted ? installs.find(({ componentsPath }) => componentsPath === wanted) : installs[0];
  let task: GeneratorCallback | undefined;

  if (!wanted && installs.length > 1) {
    throw new Error(
      `vflow UI is installed more than once: ${installs.map(({ componentsPath }) => componentsPath).join(', ')}. ` +
        'Pass --directory to choose the set to update.',
    );
  }
  if (!install && installs.length) {
    // A later run adds missing files to the installed set; written elsewhere, nothing would import them.
    const [{ componentsPath, importAlias }] = installs;
    throw new Error(
      `${importAlias} is already installed in ${componentsPath}. Run without --directory to add missing parts.`,
    );
  }

  const installed = !!install;
  if (!install && options.diff) {
    logger.info('vflow UI is not installed in this workspace: run without --diff to add it.');
    return undefined;
  }
  if (!install) {
    install = await chooseUiInstall(options);
    const taken = readTsConfigPaths(tree)[install.importAlias];
    if (taken) {
      throw new Error(
        `${install.importAlias} already maps to ${taken.join(', ')}. Pass --importAlias with another alias.`,
      );
    }
    // A first run writes the whole set; a folder of the application must not be overwritten or emptied. A thrown
    // generator writes nothing.
    if (tree.exists(install.componentsPath) && tree.children(install.componentsPath).length) {
      throw new Error(`${install.componentsPath} already has files. Pass --directory with a new or empty folder.`);
    }
    if (angularCli) setupAngularCliProject(tree, install);
    else task = await createNxLibrary(tree, install);
  }

  const directory = install.componentsPath;
  copyParts(tree, directory, options, results);
  if (installed && !options.diff) reportUnexported(tree, directory);
  return task;
}

/** The parts live outside the app's `src`, so tsconfig.app.json must include them for the editor, as in spartan. */
function setupAngularCliProject(tree: Tree, { componentsPath: directory, importAlias }: UiInstall) {
  const tsconfig = rootTsConfig(tree);
  if (!tsconfig) throw new Error('Could not find tsconfig.json to map the import alias of the parts in.');
  setJsoncValue(tree, tsconfig, ['compilerOptions', 'paths', importAlias], () => [
    `./${joinPathFragments(directory, 'src', 'index.ts')}`,
  ]);

  if (!tree.exists('tsconfig.app.json')) return;
  const current = parse(tree.read('tsconfig.app.json', 'utf-8')!)?.include;
  // Without `include` TypeScript compiles every file under the config; keep the app's own sources in it.
  const include: string[] = Array.isArray(current) ? current : ['src/**/*.ts'];
  const covered = include.some((glob) => coversParts(glob, directory));
  if (covered && Array.isArray(current)) return;
  setJsoncValue(tree, 'tsconfig.app.json', ['include'], () =>
    covered ? include : [...include, `${directory}/src/**/*.ts`],
  );
}

// Whether an include glob such as `src/**/*.ts` already takes the TypeScript files of the parts in `directory`.
function coversParts(glob: string, directory: string): boolean {
  const base = glob.replace(/^\.\//, '').match(/^(.*?)\*\*\/\*\.ts$/)?.[1];
  return base !== undefined && `${directory}/`.startsWith(base);
}

/**
 * One Angular library whose import path is the alias; the files the library generator writes are replaced.
 * @nx/angular is an optional peer: every Nx Angular workspace has it, and installing it in Angular CLI is both
 * unneeded and, with npm 10, fails to resolve.
 */
async function createNxLibrary(
  tree: Tree,
  { componentsPath: directory, importAlias }: UiInstall,
): Promise<GeneratorCallback> {
  let angular: typeof import('@nx/angular/generators');
  try {
    angular = await import(fromWorkspace(tree, '@nx/angular/generators'));
  } catch {
    throw new Error(
      'The ui generator creates an Nx library with @nx/angular. Install it, or run the command in an Angular CLI workspace.',
    );
  }
  const { libraryGenerator, UnitTestRunner } = angular;
  // Defaults apply when a generator runs from the command line, not when another generator calls it.
  const generators = readNxJson(tree)?.generators ?? {};
  const defaults = { ...generators['@nx/angular']?.['library'], ...generators['@nx/angular:library'] };
  const callback = await libraryGenerator(tree, {
    ...defaults,
    directory,
    importPath: importAlias,
    // A build target unless nx.json sets the library default otherwise.
    buildable: defaults.buildable ?? true,
    prefix: 'vui',
    skipModule: true,
    skipTests: true,
    skipFormat: true,
    strict: true,
    unitTestRunner: UnitTestRunner.None,
  });

  // The parts replace the sample code of the new library: only what the library generator has just created.
  const src = `${joinPathFragments(directory, 'src')}/`;
  const created = tree.listChanges().filter((change) => change.type === 'CREATE' && change.path.startsWith(src));
  const sample = created.filter(({ path }) => path.startsWith(`${src}lib/`) || path === `${src}index.ts`);
  for (const { path } of sample) tree.delete(path);
  return callback;
}

/** Writes or updates every file of the set and records what happened to each. */
function copyParts(tree: Tree, directory: string, options: UpdateOptions, results: Map<string, CopyResult>): void {
  for (const template of templates(FILES)) {
    const target = joinPathFragments(directory, relative(FILES, template).replace(/\.template$/, ''));
    // index.ts lists the exports of the application: an edited one is never replaced, not even by --overwrite.
    const overwritable = !target.endsWith('/src/index.ts');
    const key = relative(TEMPLATES, template).split('\\').join('/');
    results.set(target, syncCopiedFile(tree, target, key, readFileSync(template, 'utf-8'), options, overwritable));
  }
}

/**
 * A new part added by a later run is not exported until the application adds it to its index.ts. Only the parts of
 * the set are checked: other files in the folder are the application's own.
 */
function reportUnexported(tree: Tree, directory: string) {
  const index = tree.read(joinPathFragments(directory, 'src', 'index.ts'), 'utf-8') ?? '';
  const lib = join(FILES, 'src', 'lib');
  const missing = templates(lib)
    .map((template) => `./lib/${relative(lib, template).replace(/\.ts\.template$/, '')}`)
    .filter((path) => tree.exists(joinPathFragments(directory, 'src', `${path}.ts`)))
    .filter((path) => !new RegExp(`['"]${escapeRegExp(path)}(\\.js)?['"]`).test(index));
  if (missing.length) {
    logger.warn(`index.ts of the parts does not export ${missing.join(', ')}; add them if you use them.`);
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function templates(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? templates(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

/**
 * The module as the workspace resolves it: run through npx, @vflow/cli lives outside the workspace, where its
 * optional peers are not installed. A virtual tree has no files to resolve from, so the name stays as it is.
 */
function fromWorkspace(tree: Tree, module: string): string {
  try {
    return createRequire(join(tree.root, 'package.json')).resolve(module);
  } catch {
    return module;
  }
}
