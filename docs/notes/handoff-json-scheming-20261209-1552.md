# Handoff: json-scheming, after the schema module refactor

Written 2026-12-09 15:52 WEST. Every claim below was true then but may have moved on: check git state (`git log`, `git status`) before acting on it.

Repo: `C:\Users\Kevin\Documents\GitHub\json-scheming`, branch `main`, working tree clean, nothing pushed.

## Where things stand

- `386c585` landed the schema module refactor: schema modules declare their own kind and config field via `schemaModule()`, are discovered from `src/js/schema/`, and the loader fails early on duplicates. Read the commit message, `docs/adr/0001-schema-modules-declare-their-kind.md`, and `readme.md` → "Schema modules" rather than re-deriving the design.
- `ba7f427` moved the architecture review to `docs/architecture-reviews/2026-12-09.html` (5 candidates; #1 is now done; #2–#5 remain open).
- Domain vocabulary is in `GLOSSARY.md` (kind, config field, schema module, property, refinement loop, coverage, skipped, error group). Use it exactly; "field" alone is ambiguous: say config field (the column) or property (a key inside a config instance).
- `npm test` runs 11 `node:test` tests (loader seam in `test/schema_module.test.js`, CLI wiring in `test/cli.test.js` against `test/fixtures/cli/`).
- Real data (`data/input/endpoint_configs.json`, gitignored, `{fields, data}` columnar format: read it via `readInput` in `src/js/cli/input.js`) validates 892 valid / 0 invalid / 215 skipped.

## Waiting on the user

The retro (this session) ended with a question the user had not yet answered: **apply retro items #1, #2 and #4?**

1. Pre-commit hook running `npm test` (via `/setup-pre-commit`, Husky; lint-staged/Prettier optional, no formatter config exists).
2. One test over the real `src/js/schema/` directory: loads cleanly; every root has `$id`/`title`/`description`; ids start `endpoint_` for `EndpointConfig` and `step_` for `StepConfig`; every object schema with `properties` sets `additionalProperties` (catches a nested `S.object()` used instead of `strictObject()`; free string maps use `additionalProperties(S.string())` and are fine).
4. A ~4-line `CLAUDE.md` of navigation pointers: GLOSSARY.md for domain terms, docs/adr/ for decisions, readme "Schema modules" for adding a kind.

Ask before doing these; don't assume yes.

## Next work after that

- **Coverage gap in `validateRows`** (`src/js/cli/validate.js`): a filled config field with no schema module is silently ignored when its kind already has a module for another config field. Affected today: `StepConfig` of API / Query request, API / File request, FTP / Delete file (FTP has no module at all, so it already shows). Proposed: emit a skipped result per filled config field with no schema module, so the report's skipped list is the complete to-do list. Not yet decided with the user; do it test-first.
- **Remaining kinds** without a schema module: Truncate table, Import file (JSON), Import file (XML), Assign Actions, Commit Actions, Trigger pipeline, Custom, FTP / Delete file. Custom's `EndpointConfig` is empty in 5 of 12 rows → its endpoint module needs `required: false` (agreed with the user). Each new module starts as `schemaModule({...})` with `schema: strictObject()` and grows through the refinement loop.

## Gotchas learned

- fluent-json-schema: `.title()`/`.description()` called after `.prop()` attach to the last property, not the root. `schemaModule` therefore sets the root header on the built JSON (`withHeader` in `src/js/cli/schema_module.js`), with a test guarding it.
- fluent's `valueOf()` leaves `$id: undefined` keys in nested props; harmless (dropped by JSON serialisation), but `isDeepStrictEqual` against parsed JSON reports a difference.
- Test temp dirs go under `test/.tmp` (gitignored) so generated schema modules can resolve `fluent-json-schema` from `node_modules`.
- User preference (also in memory): keep each architecture review at `docs/architecture-reviews/<YYYY-MM-DD>.html`.
- Stage files by name when committing; `git add -A` once swept in an unplanned file.

## Suggested skills

- `tdd`: for the `validateRows` coverage gap and the real-schema-directory test (seams already agreed: the loader `loadSchemas`, and `scheming validate --format json` as a child process).
- `setup-pre-commit`: for retro item #1.
- `writing-for-agents`: before writing the `CLAUDE.md` pointers.
- `domain-modeling`: if new terms come up while writing the remaining schema modules.
- `code-review`: once a batch of changes is ready, review against `386c585`.
