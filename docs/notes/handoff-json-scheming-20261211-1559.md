# Handoff: json-scheming, after the docs layout; next: not yet chosen

Written 2026-12-11 15:59 WEST. Every claim below was true then but may have moved on: check git state (`git log`, `git status`) and re-run the commands before acting on it.

Repo: `C:\Users\Kevin\Documents\GitHub\json-scheming`, branch `main` at `b05570d`, clean, nothing pushed (the user has not asked to push). Background, in order: `docs/notes/handoff-json-scheming-20261209-1552.md` (design, gotchas), `…-20261209-2328.md`, `…-20261211-1128.md`, `…-20261211-1441.md`.

## What this session did (read the commits, not a summary)

The 1441 handoff's focus, "a better structure for the documents; no more tiny pages", is done.

- Prototype: branch `prototype/docs-layout` (not merged, keep it). `npm run docs:prototype` on that branch renders `step_stored_procedure` and `endpoint_api_rest_request` in three layouts, with a viewer at `data/working/docs-prototype/index.html`. Its last commit records the verdict.
- The user chose **C: module overview + shared-subschema pages**. Built test-first on `main` in `b05570d`; the decision and the rejected options are in `docs/adr/0003-docs-renders-its-own-pages.md`. `@adobe/jsonschema2md` is gone; `src/js/cli/docs.js` is our own renderer (`renderDocs` returns the pages as a Map, `writeDocs` writes them). `loadSharedGroups` in `src/js/cli/schema_module.js` maps each shared `$id` to its file name. New term in `GLOSSARY.md`: Shared subschema. Readme Workflow step 6 updated.
- Result on the real schemas (`npm run docs -- --include-drafts`): 19 pages, 838 lines in all (was 204 pages).

Choices made without asking the user, reported to them, not yet confirmed (easy to change in `docs.js`):
- Each run removes the whole `shared/` folder of the output, as well as `README.md` and the schema module pages.
- Shared page titles come from the file name (`authenticator_types` → "Authenticator types").
- The example config instance takes the first variant of every `oneOf`, every required property, and every property with an example or const.
- The table shows the first sentence of a description (cut at a full stop followed by a capital); the whole text and any "To confirm:" question of a draft go under Notes, marked ❓. The "To confirm:" split is a text convention in drafts, not an enrichment field.

## Next work

The user has not named it. Open items from earlier handoffs and this one:

1. **Write and review the enrichment descriptions.** All entries are still `draft`; only `src/enrichment/step_stored_procedure.md` has descriptions (with "To confirm:" questions). Without reviewed entries, the default `npm run docs` shows almost no descriptions. Meaning must come from the user or backend owners: don't invent semantics.
2. **Check the new docs with the user on more kinds**, e.g. `endpoint_api_file_request` (local variants, a nested object in a variant) and `step_api_rest_request` (arrays of objects), and confirm the choices above.
3. Follow-ups still open from 1441: the shared rule (every `$id` exported from a schema-directory subfolder is shared) is unconfirmed; whether `NOV_CMS` / `APPLY_*` are system names rather than companies for `anonymize`.

## Gotchas

- `core.autocrlf=true`; files show mixed CRLF/LF in the working copy. Git normalises on commit; the Edit tool is fine.
- The pre-commit hook runs `npm test` (66 tests at `b05570d`).
- Anchors in generated links use GitHub's heading slugs (`slug` in `docs.js`); a heading change needs its links to follow, which `test/docs.test.js` pins for the main cases.

## Suggested skills

- `grilling`: to pick and shape the next item with the user.
- `tdd`: for any change to `docs`; the seams are `renderDocs` (`test/docs.test.js`) and `scheming docs` as a child process against `test/fixtures/cli/` (`test/cli.test.js`).
