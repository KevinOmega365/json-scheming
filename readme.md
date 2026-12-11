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
4. `npx scheming emit`: write the JSON Schema files for UI / API consumers.
5. `npm run docs`: write the schema documentation for the same consumers, as Markdown: a `README.md` index,
   and per schema module an `<id>.md` page with the pages of its nested objects in an `<id>/` folder. Each run
   replaces those files and leaves the rest of the output folder alone. Deprecated properties are left out;
   `--include-deprecated` keeps them, marked as deprecated.

## Tests

```
npm test
```

## Commands

```
scheming validate [input] [-f table|json] [-k <kind>]... [--only-invalid] [--emit <dir>] [--allow-additional]
                  [-e <n>] [-g <index>]... [--whole] [--random]
scheming emit [-o <dir>] [--allow-additional]
scheming docs [-o <dir>] [--allow-additional] [--include-deprecated]
scheming init [--force]
```

Run them from the repo with `npm run validate` / `npm run emit` / `npm run docs`, or `node bin/scheming.js <command>` (needed for `init`,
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
the `idFields` shown in the report, and `schemas`: the directory of schema modules.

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
Use `strictObject()` for nested objects too, so undeclared properties show up as error groups.
Loading fails if two schema modules share an id or claim the same kind and config field.
A kind with no schema module is reported as **skipped**, and so is each filled config field with no schema module for its kind, so the skipped list is the complete to-do list.
