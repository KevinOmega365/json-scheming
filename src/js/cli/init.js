import fs from 'fs'

const TEMPLATE = `// Config file for the scheming CLI.
// Paths are relative to this file.
export default {
    // Default {fields, data} export to validate when no <input> is given.
    input: './data/input/configs.json',

    // Column whose value decides which schema module applies (the "kind").
    kindField: 'StepType',

    // Columns shown in the report to identify each row.
    idFields: ['StepRef'],

    // Directory of schema modules. Every top-level .js file in it is one schema module,
    // declaring the kind and config field it covers. Subfolders hold shared helpers.
    schemas: './src/js/schema',

    // Directory of enrichment documents (optional): <schema module id>.md, and shared/<$id>.md
    // for the shared subschemas. Merged into the output of emit and docs.
    enrichment: './src/enrichment',
}
`

export const writeInit = (target, { force = false } = {}) => {
    if (fs.existsSync(target) && !force) {
        throw new Error(`${target} already exists. Use --force to overwrite.`)
    }
    fs.writeFileSync(target, TEMPLATE)
}
