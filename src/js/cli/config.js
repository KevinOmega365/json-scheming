import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'

export const DEFAULT_CONFIG_PATH = './scheming.config.js'

/** Load and normalise the mapping file. Schema paths resolve relative to it. */
export const loadConfig = async (configPath = DEFAULT_CONFIG_PATH) => {
    const absolute = path.resolve(configPath)
    if (!fs.existsSync(absolute)) {
        throw new Error(
            `Mapping file not found: ${configPath}\n` +
            `Run "scheming init" to create one, or pass --config <path>.`
        )
    }
    const { default: raw } = await import(pathToFileURL(absolute).href)
    const baseDir = path.dirname(absolute)

    if (!raw?.kindField) throw new Error(`${configPath}: "kindField" is required`)
    if (!Array.isArray(raw.mappings) || raw.mappings.length === 0) {
        throw new Error(`${configPath}: "mappings" must be a non-empty array`)
    }

    const mappings = raw.mappings.map((m, i) => {
        for (const key of ['kind', 'field', 'schema']) {
            if (!m[key]) throw new Error(`${configPath}: mappings[${i}].${key} is required`)
        }
        return {
            kind: m.kind,
            field: m.field,
            required: m.required ?? true,
            schemaPath: path.resolve(baseDir, m.schema),
            name: path.basename(m.schema).replace(/\.[cm]?js$/, ''),
        }
    })

    return {
        input: raw.input && path.resolve(baseDir, raw.input),
        kindField: raw.kindField,
        idFields: raw.idFields ?? [],
        mappings,
    }
}

/** Import each schema module and build its JSON Schema. */
export const loadSchemas = async (mappings, { allowAdditional = false } = {}) => {
    const cache = new Map()
    for (const m of mappings) {
        if (cache.has(m.schemaPath)) continue
        const mod = await import(pathToFileURL(m.schemaPath).href)
        if (typeof mod.default !== 'function') {
            throw new Error(`Schema module must export default a function: ${m.schemaPath}`)
        }
        const fluent = mod.default({ allowAdditional })
        let json = typeof fluent?.valueOf === 'function' ? fluent.valueOf() : fluent
        if (allowAdditional) json = relaxAdditional(json)
        cache.set(m.schemaPath, json)
    }
    return mappings.map(m => ({ ...m, jsonSchema: cache.get(m.schemaPath) }))
}

/** Drop every `additionalProperties: false`, keeping typed maps intact. */
const relaxAdditional = (node) => {
    if (Array.isArray(node)) return node.map(relaxAdditional)
    if (node && typeof node === 'object') {
        const out = {}
        for (const [k, v] of Object.entries(node)) {
            if (k === 'additionalProperties' && v === false) continue
            out[k] = relaxAdditional(v)
        }
        return out
    }
    return node
}
