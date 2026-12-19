import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { assertTextArtifactsSafe } from './check-artifacts.mjs';

async function bundle(t, content, filename = 'chunk.js') {
  const root = await mkdtemp(join(tmpdir(), 'pythinker-artifact-proof-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, filename), content);
  return root;
}

void test('accepts the locked version in a minified DOMPurify initializer', async (t) => {
  const root = await bundle(t, 'p.version="3.5.1",p.removed=[]');
  await assertTextArtifactsSafe('Docs', root, ['3.5.1'], true);
});

void test('rejects a version outside the lock even when it meets the floor', async (t) => {
  const root = await bundle(t, 'p.version="3.5.1",p.removed=[];q.version="3.4.17",q.removed=[]');
  await assert.rejects(assertTextArtifactsSafe('Web', root, ['3.5.1'], true), /outside the lockfile/);
});

void test('rejects a copy below the security floor alongside the locked copy', async (t) => {
  const root = await bundle(t, 'p.version="3.5.1",p.removed=[];q.version="3.4.15",q.removed=[]');
  await assert.rejects(assertTextArtifactsSafe('Web', root, ['3.5.1'], true), /vulnerable DOMPurify code/);
});

void test('rejects a version assignment from unrelated code', async (t) => {
  const root = await bundle(t, 'other.version="3.5.1"');
  await assert.rejects(assertTextArtifactsSafe('Web', root, ['3.5.1'], true), /locked DOMPurify version/);
});

void test('requires a match in shipped JavaScript', async (t) => {
  const root = await bundle(t, '@license DOMPurify 3.5.1', 'chunk.js.map');
  await assert.rejects(assertTextArtifactsSafe('Web', root, ['3.5.1'], true), /locked DOMPurify version/);
});
