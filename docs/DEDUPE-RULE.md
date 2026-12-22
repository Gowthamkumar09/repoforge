# Duplicate rule

RepoForge must not create a second copy of an app that already exists
(the same rule VYNTRIX got on 2026-12-22 after it created three SOLO
variants).

The generator runs as a local app and is not in this repository, so
the enforceable guard here is catalogue-side:

```bash
node automation/dedupe-check.mjs <candidate-slug> --github Gowthamkumar09
```

Run it before creating/publishing a new app. It compares the
candidate against `applications/` folders, README catalogue rows and
(with `--github`) the owner's repos including archived ones, using
exact-name, hyphen/punctuation-insensitive and strong token-overlap
matching. On a match it prints `duplicate-skipped: ...` naming the
existing app and exits 1 — skip creation and log that line in the
daily report instead of publishing a copy. Exit 0 means genuinely new.

The local generator should call this (or the same logic) in its
publish step; until it does, this script is a manual/catalogue guard,
not an automatic block inside the generator.
