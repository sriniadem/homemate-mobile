#!/usr/bin/env node
// Verifies the pinned contract:
//   1. contract/openapi.yaml matches contract/contract.lock.json (no hand edits),
//   2. src/api/schema.gen.ts is generated from it,
//   3. it equals the approved spec on homemate-backend main (skip with --offline).
//
//   npm run contract:check                                  # compares with GitHub main
//   npm run contract:check -- --backend-dir ../homemate-backend
//   npm run contract:check -- --offline                     # checks 1 and 2 only
import { readFileSync } from 'node:fs';

import { generateTypes, lockPath, normalize, readApprovedSpec, sha256, specPath, specVersion, typesPath } from './contract-lib.mjs';

const args = process.argv.slice(2);
const failures = [];

const pinned = normalize(readFileSync(specPath, 'utf8'));
const lock = JSON.parse(readFileSync(lockPath, 'utf8'));

if (sha256(pinned) !== lock.sha256) {
  failures.push('contract/openapi.yaml was changed by hand. Run npm run contract:sync instead of editing it.');
}
if (specVersion(pinned) !== lock.specVersion) {
  failures.push(`Lock says spec ${lock.specVersion}, file says ${specVersion(pinned)}.`);
}

const types = normalize(readFileSync(typesPath, 'utf8'));
if (generateTypes(specPath) !== types) {
  failures.push('src/api/schema.gen.ts is out of date. Run npm run contract:types.');
}

if (!args.includes('--offline')) {
  try {
    const approved = await readApprovedSpec(args);
    if (approved.text !== pinned) {
      failures.push(
        `The pinned contract (${lock.specVersion}) differs from the approved spec ${specVersion(approved.text)} ` +
          `(${approved.source}). Run npm run contract:sync and adapt the app.`,
      );
    }
  } catch (error) {
    failures.push(`Could not compare with the approved spec: ${error.message}`);
  }
}

if (failures.length) {
  console.error(`Contract check failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`Contract OK: openapi ${lock.specVersion} (${lock.sha256.slice(0, 12)})`);
