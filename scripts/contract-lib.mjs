// Shared helpers for the pinned API contract (Step 6 decision 4): contract/openapi.yaml is a copy of the approved
// homemate-backend docs/05-api/openapi.yaml on the backend's main branch; contract/contract.lock.json records it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const specPath = join(root, 'contract', 'openapi.yaml');
export const lockPath = join(root, 'contract', 'contract.lock.json');
export const typesPath = join(root, 'src', 'api', 'schema.gen.ts');

export const BACKEND_SPEC_PATH = 'docs/05-api/openapi.yaml';
export const DEFAULT_SOURCE_URL = `https://raw.githubusercontent.com/sriniadem/homemate-backend/main/${BACKEND_SPEC_PATH}`;

/** LF line endings and one trailing newline, so Windows checkouts compare equal. */
export const normalize = (text) => `${text.replace(/\r\n/g, '\n').replace(/\n+$/, '')}\n`;

export const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

export const specVersion = (text) => {
  const version = parse(text)?.info?.version;
  if (typeof version !== 'string') throw new Error('openapi.yaml has no info.version');
  return version;
};

/**
 * Reads the approved spec. --backend-dir <path>: the file on the `main` branch of a local homemate-backend
 * clone (no network); otherwise the public raw URL of the backend's main branch (--source-url overrides it).
 */
export async function readApprovedSpec(args) {
  const dirIndex = args.indexOf('--backend-dir');
  if (dirIndex >= 0) {
    const dir = args[dirIndex + 1];
    if (!dir) throw new Error('--backend-dir needs a path');
    const text = execFileSync('git', ['-C', dir, 'show', `main:${BACKEND_SPEC_PATH}`], { encoding: 'utf8' });
    const commit = execFileSync('git', ['-C', dir, 'log', '-1', '--format=%H', 'main', '--', BACKEND_SPEC_PATH], {
      encoding: 'utf8',
    }).trim();
    return { text: normalize(text), source: `git:${dir}#main`, commit };
  }
  const urlIndex = args.indexOf('--source-url');
  const url = urlIndex >= 0 ? args[urlIndex + 1] : DEFAULT_SOURCE_URL;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download the approved spec (${response.status}) from ${url}`);
  return { text: normalize(await response.text()), source: url, commit: null };
}

/** Generates TypeScript types for a spec file into a temporary file and returns the content. */
export function generateTypes(specFile) {
  const dir = mkdtempSync(join(tmpdir(), 'homemate-contract-'));
  const out = join(dir, 'schema.gen.ts');
  try {
    execFileSync(process.execPath, [join(root, 'node_modules', 'openapi-typescript', 'bin', 'cli.js'), specFile, '-o', out], {
      stdio: 'pipe',
    });
    return normalize(readFileSync(out, 'utf8'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
