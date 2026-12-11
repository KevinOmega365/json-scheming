import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'

export const DEFAULT_CONFIG_PATH = './scheming.config.js'

/** Load and normalise the config file. Paths resolve relative to it. */
export const loadConfig = async (configPath = DEFAULT_CONFIG_PATH) => {
    const absolute = path.resolve(configPath)
    if (!fs.existsSync(absolute)) {
        throw new Error(
            `Config file not found: ${configPath}\n` +
            `Run "scheming init" to create one, or pass --config <path>.`
        )
    }
    const { default: raw } = await import(pathToFileURL(absolute).href)
    const baseDir = path.dirname(absolute)

    if (!raw?.kindField) throw new Error(`${configPath}: "kindField" is required`)
    if (!raw.schemas) throw new Error(`${configPath}: "schemas" (the schema module directory) is required`)

    return {
        input: raw.input && path.resolve(baseDir, raw.input),
        kindField: raw.kindField,
        idFields: raw.idFields ?? [],
        schemas: path.resolve(baseDir, raw.schemas),
        enrichment: raw.enrichment && path.resolve(baseDir, raw.enrichment),
    }
}
