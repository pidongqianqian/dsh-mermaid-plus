/**
 * Prepare the runtimes the benchmark compares.
 *
 *   node test/bench/build-runtimes.mjs
 *
 * - `mermaid11.esm.min.mjs` is Mermaid 11.17.0, the last release before ELK became
 *   part of the shipped runtime — the baseline the upgrade is measured against.
 * - `mermaid12.esm.min.mjs` is the `mermaid` devDependency version from
 *   `package.json` (what this repository currently ships), bundled the same way
 *   `build.mjs` bundles it, so the comparison is version-only.
 *
 * Both are installed into their own directories under `test/bench/.runtimes/`,
 * which is ignored by git, so changing the shipped version never silently turns
 * the baseline into a copy of the current runtime.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(dirname(here));
const runtimeDir = join(here, '.runtimes');

/** Version the upgrade left behind: no ELK in the main build. */
const BASELINE_SPEC = 'mermaid@11.17.0';
/** Version this repository ships, taken from the manifest that pins it. */
const SHIPPED_SPEC = `mermaid@${JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).devDependencies.mermaid.replace(/^[^0-9]*/, '')}`;

/** Prefer the interpreter npm was started with; Windows cannot spawn bare `npm`. */
const npmCli = process.env.npm_execpath;

/** Install one spec into its own prefix and bundle it to `outfile`. */
async function prepare(spec, name, outfile) {
	const prefix = join(runtimeDir, 'installs', name);
	mkdirSync(prefix, { recursive: true });
	const args = ['install', '--prefix', prefix, '--no-save', '--no-audit', '--no-fund', spec];
	if (npmCli === undefined) {
		execFileSync('npm', args, { stdio: 'inherit', shell: process.platform === 'win32' });
	} else {
		execFileSync(process.execPath, [npmCli, ...args], { stdio: 'inherit' });
	}
	await build({
		entryPoints: [join(prefix, 'node_modules', 'mermaid', 'dist', 'mermaid.esm.min.mjs')],
		bundle: true,
		format: 'esm',
		minify: true,
		target: 'es2022',
		outfile: join(runtimeDir, outfile),
		logLevel: 'warning',
	});
	console.log(`bundled ${spec} -> .runtimes/${outfile}`);
}

mkdirSync(runtimeDir, { recursive: true });
await prepare(BASELINE_SPEC, 'v11', 'mermaid11.esm.min.mjs');
await prepare(SHIPPED_SPEC, 'shipped', 'mermaid12.esm.min.mjs');
