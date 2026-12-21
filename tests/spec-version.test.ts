import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

test('SDK tracks public API spec v1.0.499', () => {
  const version = readFileSync(join(here, '..', '.meshapi-spec-version'), 'utf8').trim();
  assert.equal(version, 'v1.0.499');
});
