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
2. `npx scheming validate`: see which config instances fail, with errors grouped by path.
3. Extend the schema module named in `scheming.config.js` and re-run until it reports 0 invalid.
4. `npx scheming emit`: write the JSON Schema files for UI / API consumers.

## Commands

```
scheming validate [input] [-f table|json] [-k <kind>]... [--only-invalid] [--emit <dir>] [--allow-additional]
                  [-e <n>] [-g <index>]... [--whole] [--random]
scheming emit [-o <dir>] [--allow-additional]
scheming init [--force]
```

All commands take `-c, --config <path>` (default `./scheming.config.js`).
`validate -e <n>` shows up to n **error examples** under each error group: the distinct values found at the
error path, labelled with the `idFields`. `-g <index>` (repeatable) narrows this to groups by their index in
"Errors grouped by path". `--whole` shows whole config instances, and `--random` picks at random.

`validate` exits 1 when any instance is invalid and 2 on a usage or input error.

## Mapping file

`scheming.config.js` sets the default `input` and the `kindField` (the column that picks the schema).
It also sets the `idFields` shown in the report, and `mappings` of `{ kind, field, schema, required }`.
A config field with no mapping for its kind is **skipped**. A missing value is **invalid** when `required` (the default),
otherwise **skipped**.

Each schema module must `export default` a function `({ allowAdditional }) => fluentSchema`.
