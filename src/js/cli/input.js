import fs from 'fs'
import { zip_data_fields } from '../util/zip_data_fields_json.js'

const EXPECTED_SHAPE = `Expected the {fields, data} export format:
{
    "fields": [ { "name": "StepType" }, { "name": "EndpointConfig" }, ... ],
    "data":   [ [ "API / Query request", "{...json...}", ... ], ... ]
}`

/** Read a {fields, data} export and return one object per row. */
export const readInput = (inputPath) => {
    if (!inputPath) {
        throw new Error(`No input given. Pass <input> or set "input" in the mapping file.\n${EXPECTED_SHAPE}`)
    }
    if (!fs.existsSync(inputPath)) {
        throw new Error(`Input file not found: ${inputPath}\n${EXPECTED_SHAPE}`)
    }
    let parsed
    try {
        parsed = JSON.parse(fs.readFileSync(inputPath, 'utf8'))
    } catch (e) {
        throw new Error(`Input file is not valid JSON: ${inputPath}\n${e.message}`)
    }
    if (!Array.isArray(parsed?.fields) || !Array.isArray(parsed?.data)) {
        throw new Error(`Input file has the wrong shape: ${inputPath}\n${EXPECTED_SHAPE}`)
    }
    return zip_data_fields(parsed)
}
