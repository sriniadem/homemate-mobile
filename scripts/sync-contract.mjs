#!/usr/bin/env node
// Updates the pinned contract from the approved spec on homemate-backend main, rewrites the lock file and
// regenerates src/api/schema.gen.ts. Review the diff: contract changes usually need app changes.
//
//   npm run contract:sync                                   # from GitHub main
//   npm run contract:sync -- --backend-dir ../homemate-backend
import { writeFileSync } from 'node:fs';

import { generateTypes, lockPath, readApprovedSpec, sha256, specPath, specVersion, typesPath } from './contract-lib.mjs';

const approved = await readApprovedSpec(process.argv.slice(2));
writeFileSync(specPath, approved.text);
const lock = {
  specVersion: specVersion(approved.text),
  sha256: sha256(approved.text),
  source: approved.source,
  sourceCommit: approved.commit,
};
writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
writeFileSync(typesPath, generateTypes(specPath));
console.log(`Pinned openapi ${lock.specVersion} (${lock.sha256.slice(0, 12)}) from ${lock.source}`);
