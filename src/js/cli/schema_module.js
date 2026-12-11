import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'
import S from 'fluent-json-schema'

/** An object schema that refuses properties it does not declare. */
export const strictObject = () => S.object().additionalProperties(false)

const SCHEMA_MODULE = Symbol('schema module')

/** Declare a schema module: the schema for one kind in one config field. */
export const schemaModule = ({ id, kind, field, required = true, title, description, schema }) => ({
    [SCHEMA_MODULE]: true,
    id,
    kind,
    field,
    required,
    jsonSchema: withHeader(schema.valueOf(), { id, title, description }),
})

/**
 * Put id, title and description on the root of the built JSON Schema. Set on the
 * fluent builder after .prop() calls, fluent attaches them to the last property.
 */
const withHeader = ({ $schema, ...rest }, { id, title, description }) => ({ $schema, $id: id, title, description, ...rest })

/** Load every top-level schema module in `dir`. */
export const loadSchemas = async (dir, { allowAdditional = false } = {}) => {
    const files = fs.readdirSync(dir, { withFileTypes: true })
        .filter(e => e.isFile() && /\.[cm]?js$/.test(e.name))
        .map(e => path.join(dir, e.name))
        .sort()

    const byId = new Map()
    const byTarget = new Map()
    const loaded = []
    for (const file of files) {
        const { default: mod } = await import(pathToFileURL(file).href)
        if (!mod?.[SCHEMA_MODULE]) {
            throw new Error(`${file} is not a schema module: its default export must come from schemaModule()`)
        }
        if (byId.has(mod.id)) {
            throw new Error(`Duplicate schema module id "${mod.id}": ${byId.get(mod.id)} and ${file}`)
        }
        const target = JSON.stringify([mod.kind, mod.field])
        if (byTarget.has(target)) {
            throw new Error(`Two schema modules claim kind "${mod.kind}" in config field "${mod.field}": ${byTarget.get(target)} and ${file}`)
        }
        byId.set(mod.id, file)
        byTarget.set(target, file)
        loaded.push({ ...mod, file, jsonSchema: allowAdditional ? relaxAdditional(mod.jsonSchema) : mod.jsonSchema })
    }
    return loaded
}

/**
 * The $ids of the shared subschemas: every fluent schema with a $id exported from a file in a
 * subfolder of `dir` (e.g. auth/, paging/). Each has its own enrichment document.
 */
export const loadSharedIds = async (dir) => new Set((await loadSharedGroups(dir)).keys())

/**
 * The shared subschemas by the file that exports them: a Map from each $id to the name of its
 * file without extension (e.g. '#BasicAuthenticator' → 'authenticator_types'). docs writes one
 * page per such file.
 */
export const loadSharedGroups = async (dir) => {
    const groups = new Map()
    const files = fs.readdirSync(dir, { withFileTypes: true, recursive: true })
        .filter(e => e.isFile() && /\.[cm]?js$/.test(e.name) && path.resolve(e.parentPath) !== path.resolve(dir))
        .map(e => path.join(e.parentPath, e.name))
        .sort()
    for (const file of files) {
        for (const value of Object.values(await import(pathToFileURL(file).href))) {
            const id = value?.isFluentSchema ? value.valueOf().$id : undefined
            if (id) groups.set(id, path.basename(file).replace(/\.[cm]?js$/, ''))
        }
    }
    return groups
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
