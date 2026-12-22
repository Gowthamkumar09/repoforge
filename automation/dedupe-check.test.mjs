import assert from 'node:assert/strict';
import test from 'node:test';
import { collectCatalogueExisting, findDuplicate } from './dedupe-check.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const existing = [
  { slug: 'an-ai-expense-management', source: 'applications/ folder' },
  { slug: 'ai-resume-architect', source: 'README catalogue' },
  { slug: 'solo-self-supervised-on-policy-rl', source: 'GitHub repo (archived)' },
];

test('exact duplicate blocked', () => {
  assert.equal(findDuplicate('ai-resume-architect', existing)?.matched.slug, 'ai-resume-architect');
});

test('hyphen-variant duplicate blocked', () => {
  assert.equal(
    findDuplicate('solo-self-supervised-onpolicy-rl', existing)?.matched.slug,
    'solo-self-supervised-on-policy-rl',
  );
});

test('token-overlap duplicate blocked', () => {
  assert.equal(
    findDuplicate('ai-expense-management-app', existing)?.matched.slug,
    'an-ai-expense-management',
  );
});

test('genuinely new allowed', () => {
  assert.equal(findDuplicate('campus-attendance-tracker', existing), null);
});

test('catalogue collection finds real entries', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const refs = collectCatalogueExisting(root);
  assert.ok(refs.some((r) => r.slug === 'an-ai-expense-management'));
});
