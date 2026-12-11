# Handoff: json-scheming, after adding `scheming docs`

Written 2026-12-11 11:28 WEST. Every claim below was true then but may have moved on: check git state (`git log`, `git status`) and re-run the commands before acting on it.

Repo: `C:\Users\Kevin\Documents\GitHub\json-scheming`, branch `main`, nothing pushed (the user has not asked to push). Start with the earlier handoffs for background: `docs/notes/handoff-json-scheming-20261209-1552.md` (design, glossary, gotchas) and `docs/notes/handoff-json-scheming-20261209-2328.md` (schema module batch, open questions that are still open).

## Where things stand

- `e0e2c67` added `scheming docs` (schema documentation as Markdown via `@adobe/jsonschema2md`, a project dependency). Read its commit message, `src/js/cli/docs.js` and the readme ("Workflow" step 5, "Commands") rather than re-deriving the design. Its tests are the `docs …` cases in `test/cli.test.js`. `test/schema_directory.test.js` now requires a `title` on every `oneOf`/`anyOf` variant.
- `245df36` (pulled from the remote) documents running the CLI with `npm run validate|emit|docs`. `npx scheming` does not work inside the repo.
- `npm test`: 21 tests pass, and the pre-commit hook runs them.
- Untracked, not committed by this session: `docs/notes/resources/` with `EnrichSchemaUsefulnessForHumans.md` and `WhatMakesAGoodJsonSchema.md`. The user called the folder `./notes/resources`, but the files are in `docs/notes/resources/`. Ask whether to commit them.

## Next work, as the user put it

### 1. Add "Enrich Schema Usefulness for Humans" to the workflow

The user wants it as a workflow step. Source: `docs/notes/resources/EnrichSchemaUsefulnessForHumans.md`, which covers annotation keywords (`title`, `description`, `examples`, `default`, `deprecated` paired with a description that names the replacement, and `$comment` for maintainers), root-level `examples`, Markdown in descriptions, and explaining patterns in prose. `WhatMakesAGoodJsonSchema.md` is the companion.

Nothing has been decided. Grill the user before building. Open questions:
- Is it a manual step (readme "Workflow" text after coverage, before emit/docs), a CLI check (e.g. a lint/report of properties missing `title`/`description`), a test in `test/schema_directory.test.js` like the variant-title rule, or some mix?
- Which keywords are expected, and where: every property, or only roots and variants?
- Where do descriptions come from? The real config instances can supply `examples`, but the meaning has to come from the user or the backend owners. Don't invent semantics. The previous session added only titles for this reason.
- Is it a new domain concept (a phase after the refinement loop?) that belongs in `GLOSSARY.md`? It may need a term alongside "refinement loop" and "coverage".
- `default` should only be set where the backend really applies it. Note that the shared handler variants already use `.default()` on their `Type` const.
- fluent gotcha: `.title()`/`.description()` after `.prop()` attach to the last property (see the 1552 handoff). Put them right after `.id()` or on the property's own builder.

### 2. Revisit docs generation: "too many tiny files"

Measured on the current 16 schema modules: `npm run docs` writes **207 pages, and 146 of them are 3 lines** (`## X Type` and the type). jsonschema2md writes a page per subschema, even with `layout: 'nested'`. Facts from probing the library (v9.3.0) in an earlier session:
- `singleFile: true` gives one page per schema module, but `oneOf` variants become "Untitled object in …" with no detail. The variant titles added since may improve this, so re-check.
- Calling `jsonschema2md()` **without** `outDir` returns `{ readme, markdown }`: each page has `fileName` (nested ones like `step_stored/properties-procedure.md`), `markdownAst` and `content`. So `docs` could write the files itself, for example merging subpages or skipping the trivial ones.
- `skipProperties` / `includeProperties` options exist (see `node_modules/@adobe/jsonschema2md/lib/index.js` around its JSDoc).
- Alternatives worth weighing: a small hand-written renderer over the JSON Schema (one page per schema module, nested tables) instead of jsonschema2md.
- The library logs to the console with no quiet option. See the workaround and comment in `src/js/cli/docs.js`.

Agreed behaviour to keep unless the user changes it: build artifact in `./data/working/docs/` (gitignored), `-o`, `--allow-additional`, deprecated properties left out by default and marked under `--include-deprecated`, each run replaces only its own files, `Wrote …` output only.

Item 1 likely changes what the docs show (descriptions, examples), so the user may want to settle it first, or design both together.

## Follow-ups noticed, not yet raised as work

- `src/js/schema/endpoint_api_file_request_schema.js` defines its own copies of the basic/OAuth2 authenticators and the no-paging handler instead of importing from `auth/` and `paging/`.
- Array-item objects have no title, so their doc pages say "Untitled object" (e.g. `Parameters` items in `step_stored_procedure`, `FilesToIgnore`/`MappingFields` items in `step_insert_file_filestore`).

## Suggested skills

- `grilling` + `domain-modeling` (or `grill-with-docs`): for item 1 before any code, and for item 2's choice between options.
- `prototype`: to compare doc layouts (singleFile vs merged pages vs a custom renderer) on the real schema modules before committing to one.
- `tdd`: for any change to `docs` or a new check; the seams are `scheming docs`/`validate` run as a child process against `test/fixtures/cli/`, and the real-schema-directory test.
- `writing-for-agents`: if the enrichment step lands in the readme or `CLAUDE.md`.
