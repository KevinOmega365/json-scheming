# json-scheming

Turn organically grown JSON config instances into formal JSON Schema. Schemas are written by hand
as fluent JS schema modules. You refine them until every config instance validates (coverage).
See [GLOSSARY.md](GLOSSARY.md).

## Setup

```
npm install
```

## Workflow

1. Export the configs in `{fields, data}` format (e.g. via `src/sql/get_endpoint_cofigs.sql`) to `data/input/`.
2. `npm run validate`: see which config instances fail, with errors grouped by path.
3. Extend the kind's schema module in `src/js/schema/` and re-run until it reports 0 invalid.
4. Enrichment: `npm run enrich` adds a draft entry, with examples from the config instances, to the kind's
   enrichment document in `src/enrichment/` for every property path that has none, and reports what is left to describe.
   Write the descriptions, have someone who knows the kind review them, and set each reviewed entry's `Status: reviewed`.
   See [Enrichment](#enrichment).
5. `npm run emit`: write the JSON Schema files for UI / API consumers, with the reviewed enrichment merged in.
6. `npm run docs`: write the schema documentation for the same consumers, as Markdown: a `README.md` index,
   an `<id>.md` page per schema module (an example config instance, a property table, a table per nested object
   and per variant, and notes with the longer descriptions and the "To confirm:" questions of drafts), and a
   `shared/<file>.md` page per file of shared subschemas, linked from every page that uses them
   ([ADR 0003](docs/adr/0003-docs-renders-its-own-pages.md)). Each run replaces those files and the `shared/`
   folder, and leaves the rest of the output folder alone. Deprecated properties are left out;
   `--include-deprecated` keeps them, marked as deprecated. `--include-drafts` (on `emit` too) also merges draft entries.

## Tests

```
npm test
```

## Commands

```
scheming validate [input] [-f table|json] [-k <kind>]... [--only-invalid] [--emit <dir>] [--allow-additional]
                  [-e <n>] [-g <index>]... [--whole] [--random]
scheming emit [-o <dir>] [--allow-additional] [--include-drafts]
scheming docs [-o <dir>] [--allow-additional] [--include-deprecated] [--include-drafts]
scheming enrich [input]
scheming init [--force]
```

Run them from the repo with `npm run validate` / `emit` / `docs` / `enrich`, or `node bin/scheming.js <command>` (needed for `init`,
which has no npm script). `npx scheming` does not work inside this repo: npm does not link a package's own `bin`, so
`npx` looks for a `scheming` package on the registry instead. Run `npm link` once if you want a global `scheming` command.

Put `--` before any flags with `npm run`, or npm takes them as its own options (`-f` becomes npm's `--force`):

```
npm run validate -- -k "Stored Procedure" --only-invalid
npm run emit -- -o out/
```

All commands take `-c, --config <path>` (default `./scheming.config.js`).
`validate -e <n>` shows up to n **error examples** under each error group: the distinct values found at the
error path, labelled with the `idFields`. `-g <index>` (repeatable) narrows this to groups by their index in
"Errors grouped by path". `--whole` shows whole config instances, and `--random` picks at random.

`validate` exits 1 when any instance is invalid and 2 on a usage or input error.

## Config file

`scheming.config.js` sets the default `input`, the `kindField` (the column that picks the schema module),
the `idFields` shown in the report, `schemas`: the directory of schema modules, and `enrichment` (optional): the
directory of enrichment documents, which `emit` and `docs` merge in and `enrich` writes to, and `anonymize` (optional):
the `[/pattern/g, 'replacement']` rules for names `enrich` must not copy into examples.

## Schema modules

Every top-level `.js` file in the `schemas` directory is a schema module; subfolders (e.g. `auth/`, `paging/`)
hold shared pieces. A schema module covers one kind in one config field:

```js
import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

export default schemaModule({
    id: 'step_stored_procedure',     // <config field>_<kind>; names the report entry and emitted <id>.json
    kind: 'Stored Procedure',
    field: 'StepConfig',
    // required: false,               // an empty config field is skipped instead of invalid
    title: 'Step Stored Procedure',
    description: 'Pipeline step configuration for stored procedures',
    schema: strictObject()
        .prop('Procedure', S.string().required()),
})
```

Start a new kind with `schema: strictObject()` and grow it through the refinement loop (see [GLOSSARY.md](GLOSSARY.md)).
Use `strictObject()` for nested objects too, so undeclared properties show up as error groups. Give every object
schema (nested objects, array items, maps, variants) a `.title()` on its own builder: a test requires it.
Loading fails if two schema modules share an id or claim the same kind and config field.
A kind with no schema module is reported as **skipped**, and so is each filled config field with no schema module for its kind, so the skipped list is the complete to-do list.

## Enrichment

Once a kind has coverage, its schema says what a config instance may contain but not what it means. Enrichment adds that
meaning (descriptions, examples, labels) in an **enrichment document** per schema module, `src/enrichment/<id>.md`,
which domain experts can read and review without touching code ([ADR 0002](docs/adr/0002-enrichment-lives-in-its-own-document.md)).
Shared subschemas (every `$id` exported from a subfolder of the schema directory, e.g. the authenticators) have their own
document, `src/enrichment/shared/<$id without #>.md`, applied wherever they are used.

```md
# Step Stored Procedure (step_stored_procedure)

Free text before the first entry: notes for reviewers.

## `Parameters[].ParameterName`

Status: reviewed
Title: Parameter name
Comment: For maintainers only: emitted as $comment.

Name of the procedure parameter, without the leading `@`. Any Markdown, several paragraphs.

Examples:
- `"ClearLog"`
```

- The heading is a property path in backticks: `(root)`, `Name`, `A.B`, `A[]` for array items, `A<Variant title>` for a
  `oneOf`/`anyOf` variant.
- `Status:` is `draft` or `reviewed` and is required. `Title:` and `Comment:` are optional, and so are the description and
  the `Examples:` list, one JSON value in backticks per line, which must come last.
- `emit` and `docs` merge only reviewed entries unless given `--include-drafts`. An entry for a path that no longer exists,
  or one that belongs in a shared document, fails them, and a test, so the documents cannot drift from the schema modules.
- What stays in the schema module: `deprecated`, `default` (only where the backend really applies it) and the titles of
  object schemas. Put the replacement of a deprecated property in its entry's description.

`enrich` never changes an existing entry. Its examples come from the valid config instances: at most 3 distinct scalar values,
anonymised (URL hosts become `example.com`, query values `…`, ID-like path segments `{id}`, e-mail addresses and GUIDs
replaced), with none for consts or under property names that look secret (`pass`, `secret`, `token`, `key`, `credential`,
`auth`). The config's `anonymize` rules then replace customer, contractor and field names, e.g. Aker BP with GloboCorp,
in the case they were written. A name missing from those rules passes through: check new examples before committing, and add
a rule rather than editing the example.
