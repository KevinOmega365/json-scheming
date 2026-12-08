import fs from 'fs'

const TEMPLATE = `// Mapping file for the scheming CLI.
// Paths are relative to this file.
export default {
    // Default {fields, data} export to validate when no <input> is given.
    input: './data/input/configs.json',

    // Column whose value decides which schema applies (the "kind").
    kindField: 'StepType',

    // Columns shown in the report to identify each row.
    idFields: ['QuerySystem', 'QueryName'],

    // One entry per (kind, config field). A field with no entry for a kind is skipped.
    // required (default true): a missing value is invalid; when false it is skipped.
    mappings: [
        // { kind: 'My kind', field: 'MyConfig', schema: './src/js/schema/my_schema.js' },
    ],
}
`

export const writeInit = (target, { force = false } = {}) => {
    if (fs.existsSync(target) && !force) {
        throw new Error(`${target} already exists. Use --force to overwrite.`)
    }
    fs.writeFileSync(target, TEMPLATE)
}
