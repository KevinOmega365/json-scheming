# Handoff: json-scheming, after enrichment; next: a better docs structure

Written 2026-12-11 14:41 WEST. Every claim below was true then but may have moved on: check git state (`git log`, `git status`) and re-run the commands before acting on it.

Repo: `C:\Users\Kevin\Documents\GitHub\json-scheming`, branch `main`, clean, nothing pushed (the user has not asked to push). Background, in order: `docs/notes/handoff-json-scheming-20261209-1552.md` (design, gotchas), `…-20261209-2328.md`, `…-20261211-1128.md` (the docs item this session picks up is its "Next work" item 2).

## Focus for next session, as the user put it

"Let's work on a better structure for the documents next time; no more tiny pages."

"The documents" means the schema documentation `npm run docs` writes (`src/js/cli/docs.js`, via `@adobe/jsonschema2md` with `layout: 'nested'`). It does **not** mean the enrichment documents in `src/enrichment/`.

## What this session did (read the commits, not a summary)

Item 1 of the previous handoff, enrichment, is done: `git log 80b52c8^..d8055b0`. Design: `docs/adr/0002-enrichment-lives-in-its-own-document.md`, `GLOSSARY.md` (Enrichment, Enrichment document, Draft/Reviewed), readme sections "Workflow" and "Enrichment". All descriptions are still `draft`. Only `src/enrichment/step_stored_procedure.md` has written descriptions (pilot, with "To confirm:" questions for a reviewer). The others are scaffolds with examples only.

Decisions the user made that the docs layout must keep:
- `emit`/`docs` merge only reviewed enrichment entries; `--include-drafts` adds drafts. Deprecated properties left out unless `--include-deprecated`. Build artifact in `./data/working/docs/` (gitignored), `-o`, `--allow-additional`, each run replaces only its own files, output is `Wrote …` lines only. The existing `docs …` tests in `test/cli.test.js` pin these. One of them asserts the current file layout (`step_stored/properties-procedure.md`), so it will change with the layout.
- Every object schema now has a title (test-enforced), so there are no more "Untitled object" pages.
- Customer, contractor and field names are anonymised in harvested examples (`anonymize` in `scheming.config.js`). Don't put real names back into generated docs.

## Measurements (at 14:41, `npm run docs -- --include-drafts`)

- 204 pages for 16 schema modules. By line count: 111 pages ≤ 15 lines, 56 of 16–40, 38 > 40. Without drafts, the previous handoff measured 146 pages of 3 lines.
- A typical property page, e.g. `data/working/docs/step_stored_procedure/properties-timeout.md`, holds only the type and examples (one fenced block per example). Its description sits on the parent page's table.
- Names nest deeply: `step_stored_procedure/properties-parameters-parameter-properties-parametername.md`.

## Options already known (from the 1128 handoff, still unexplored)

- `singleFile: true` in jsonschema2md: one page per schema module. Variants used to render as "Untitled object …". Variant and object titles now exist, so re-check.
- Call `jsonschema2md()` **without** `outDir`: it returns `{ readme, markdown }` with `fileName`, `markdownAst` and `content` per page, so `docs` can merge subpages or drop trivial ones itself.
- `skipProperties` / `includeProperties` options (JSDoc in `node_modules/@adobe/jsonschema2md/lib/index.js`).
- A small hand-written renderer over the enriched JSON Schema: one page per schema module (plus one per shared subschema?), nested property tables, descriptions and examples inline. Now the enrichment merge exists (`enrichSchemas` in `src/js/cli/enrichment.js`), this may be simpler than bending jsonschema2md, and would drop the dependency and its console muting.

Questions for the user before building: one page per schema module, or also one per shared subschema (authenticators and paging handlers appear in several modules)? How should `oneOf` variants show: sections, or a table per variant? Should the "To confirm:" lines in draft descriptions appear in docs? Are examples shown per property, or only a root example? Is the readers' format still Markdown, or is HTML (a published page) wanted?

## Follow-ups noticed, not raised as work

- `enrich` treats every export with a `$id` from a schema-directory subfolder as shared (`loadSharedIds` in `src/js/cli/schema_module.js`). The user hasn't explicitly confirmed this rule.
- Name rules: NOV and Apply were classed as companies, but `NOV_CMS` / `APPLY_*` might be system names. Ask if it matters.
- Many files are CRLF. Scripted edits must normalise line endings (see how this session's edits did it), or the Edit tool works fine.

## Suggested skills

- `grilling`: settle the questions above before building.
- `prototype`: render `step_stored_procedure` and `endpoint_api_rest_request` (variants, shared subschemas) with two or three layouts and let the user compare.
- `tdd`: change `docs` test-first. The seam is `scheming docs` run as a child process against `test/fixtures/cli/` (it now has a shared subschema in `schemas/handlers/` and enrichment documents).
- `codebase-design`: if replacing jsonschema2md with an own renderer, to shape that module.
- `domain-modeling`: if the docs structure needs new terms or an ADR (replacing jsonschema2md would be ADR-worthy).
