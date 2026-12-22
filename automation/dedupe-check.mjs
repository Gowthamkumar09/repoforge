#!/usr/bin/env node
/**
 * RepoForge duplicate guard (catalogue-side, added 2026-12-22).
 *
 * The RepoForge generator itself runs as a local app and is NOT in
 * this repository, so this script is the guard that lives here: run
 * it before creating/publishing a new app, e.g.
 *
 *   node automation/dedupe-check.mjs <candidate-slug> [--github <owner>]
 *
 * It compares the candidate against applications/ folders and the
 * README catalogue rows (and, with --github, the owner's public
 * repos including archived ones). Exit 1 + "duplicate-skipped: ..."
 * when a close match exists; exit 0 when genuinely new. Same
 * conservative rules as VYNTRIX's app-dedupe.ts: exact name, same
 * name ignoring hyphens/punctuation/numeric suffix, or strong token
 * overlap. Wire this into the local generator's publish step.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GENERIC = new Set([
  'ai', 'app', 'apps', 'tool', 'tools', 'platform', 'sdk', 'api',
  'manager', 'system', 'the', 'a', 'an', 'for', 'and', 'with',
]);

export function tokens(raw) {
  return raw.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean);
}
export function joined(raw) {
  return tokens(raw).join('');
}
function identity(raw) {
  return new Set(tokens(raw).filter((t) => !GENERIC.has(t)));
}

export function findDuplicate(candidateSlug, existing) {
  const cand = candidateSlug.toLowerCase();
  const candJoined = joined(cand.replace(/-\d+$/, ''));
  const candTokens = identity(cand);
  for (const ref of existing) {
    const slug = ref.slug.toLowerCase();
    if (cand === slug) return { matched: ref, reason: 'exact slug already exists' };
    if (candJoined && candJoined === joined(slug.replace(/-\d+$/, ''))) {
      return { matched: ref, reason: 'same name ignoring hyphens/punctuation/numeric suffix' };
    }
    const refTokens = identity(slug);
    if (candTokens.size && refTokens.size) {
      const shared = [...candTokens].filter((t) => refTokens.has(t)).length;
      const containment = shared / Math.min(candTokens.size, refTokens.size);
      const jaccard = shared / (candTokens.size + refTokens.size - shared);
      if (shared >= 3 && containment >= 0.75) {
        return { matched: ref, reason: `token overlap ${shared}/${Math.min(candTokens.size, refTokens.size)} identity tokens shared` };
      }
      if (shared >= 2 && jaccard >= 0.6) {
        return { matched: ref, reason: `token similarity ${jaccard.toFixed(2)}` };
      }
    }
  }
  return null;
}

export function collectCatalogueExisting(rootDir) {
  const out = [];
  const seen = new Set();
  const add = (slug, source) => {
    const key = slug.toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push({ slug, source });
  };
  try {
    for (const e of fs.readdirSync(path.join(rootDir, 'applications'), { withFileTypes: true })) {
      if (e.isDirectory()) add(e.name, 'applications/ folder');
    }
  } catch { /* no applications/ yet */ }
  try {
    const readme = fs.readFileSync(path.join(rootDir, 'README.md'), 'utf8');
    for (const m of readme.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)+)`/g)) {
      add(m[1], 'README catalogue');
    }
  } catch { /* README unreadable */ }
  return out;
}

async function collectGithubExisting(owner) {
  const out = [];
  for (let page = 1; page <= 5; page++) {
    const res = await fetch(
      `https://api.github.com/users/${owner}/repos?per_page=100&page=${page}`,
      { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'RepoForge-dedupe' } },
    );
    if (!res.ok) throw new Error(`GitHub repo list failed: HTTP ${res.status}`);
    const repos = await res.json();
    for (const r of repos) {
      out.push({ slug: r.name, source: r.archived ? 'GitHub repo (archived)' : 'GitHub repo' });
    }
    if (repos.length < 100) break;
  }
  return out;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const slug = process.argv[2];
  const ghIdx = process.argv.indexOf('--github');
  const owner = ghIdx !== -1 ? process.argv[ghIdx + 1] : null;
  if (!slug) {
    console.error('usage: node automation/dedupe-check.mjs <candidate-slug> [--github <owner>]');
    process.exit(2);
  }
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const existing = collectCatalogueExisting(rootDir);
  if (owner) existing.push(...(await collectGithubExisting(owner)));
  const dup = findDuplicate(slug, existing);
  if (dup) {
    console.log(
      `duplicate-skipped: "${slug}" matches existing "${dup.matched.slug}" (${dup.matched.source}; ${dup.reason}); not creating app/repo`,
    );
    process.exit(1);
  }
  console.log(`ok: "${slug}" is not a duplicate of ${existing.length} existing entries`);
}
