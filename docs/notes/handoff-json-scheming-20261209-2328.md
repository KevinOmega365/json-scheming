# Handoff: json-scheming, after the schema module batch

Written 2026-12-09 23:28 WEST. Every claim below was true then but may have moved on: check git state (`git log`, `git status`) and re-run validation before acting on it.

Repo: `C:\Users\Kevin\Documents\GitHub\json-scheming`, branch `main`, working tree clean, nothing pushed (the user has not asked to push).

The previous handoff, `docs/notes/handoff-json-scheming-20261209-1552.md`, gives the background: the design, glossary and gotchas. Everything under its "Waiting on the user" and "Next work" headings has since been done. See `git log 1dff27e~4..HEAD`.

## Where things stand

- This session added schema modules for every kind except Custom, one commit each from `d22090e` to `d708f23`. The commit messages give the required and optional properties of each module and the row counts behind them.
- Real data (`data/input/endpoint_configs.json`, the `input` default in `scheming.config.js`, so `node bin/scheming.js validate --format json` needs no arguments) gives **1186 valid / 0 invalid / 12 skipped of 1198**. Only **Custom** (12 rows) is still skipped.
- `npm test`: 16 tests pass. The pre-commit hook runs them on every commit.
- Earlier this session, `data/input/` briefly held an 83-row partial export. The full export (about 1196 rows, about 490 KB) was put back. If the counts look far too small, check the file before you suspect the code.

## Next work: Custom

- `EndpointConfig` is empty in 5 of its 12 rows. The user agreed its endpoint module gets `required: false`. Profile both config fields before writing either module.
- So far: for each kind, profile the filled config fields, write a strict schema module, and make every property filled in every row required. Run `validate`, then confirm there are no error groups, then ask before each commit, and stage files by name. The user has said yes to every commit so far, but ask each time.
- A throwaway profiler from this session may still be at `C:\Users\Kevin\AppData\Local\Temp\probe.mjs`: `node probe.mjs <input> "<kind>" <ConfigField>` prints each property path with its count, types and distinct values. It's not part of the repo, so rewrite it if it's gone.

## Open questions (raised with the user, not yet answered; don't change these unasked)

- `AutoCreateTableView` is required in `step_api_file_request` (all 7 rows have it) but optional in `step_api_rest_request` (78 of 82). Should they match?
- `StoreMode` (always `TABULAR`) and `DataRootPath` (always `.`) in `step_import_file_json` accept any string. Should they be pinned to an enum or const?
- The `FilesToIgnore` item type is defined twice, in `step_import_file_json` and `step_insert_file_filestore`. It could move to a shared subfolder.
- `TableMappingRef` and `GroupRef` are UUIDs but accept any string: Ajv in `src/js/cli/validate.js` has no `ajv-formats`, so `format('uuid')` would not be checked. Add `ajv-formats` or a pattern if wanted.
- `QuerySystem` and `QueryName` in API / Query request's `StepConfig` duplicate the export columns of the same names. They match in all 82 rows.

## Gotchas learned (on top of the previous handoff's)

- fluent-json-schema: `nestedObject.required()` does **not** make the nested object required. It re-marks that object's last property, and the loader fails with "'required' has repeated keys". Write `.prop('X', nestedObject).required()` on the parent instead (see `src/js/schema/endpoint_ftp_delete_file_schema.js`).
- `format(...)` is not checked (no format plugin, `strict: false`), so don't use it as if it validates.
- A `cd` in a Bash call can persist and change the session's working directory. Use absolute paths.

## Suggested skills

- `tdd`: if Custom needs any behaviour change in the loader or validator (for example, how `required: false` interacts with partly empty config fields).
- `domain-modeling`: if Custom's config brings up new terms, or to add the fluent `.required()` gotcha or the meaning of "required" (present in every row) to `GLOSSARY.md` or the readme.
- `code-review`: once Custom is done, review the batch against `1dff27e`.
- `writing-for-agents`: if the gotchas above move into `CLAUDE.md` or the readme.
