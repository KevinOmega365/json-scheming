import fs from 'fs'
import path from 'path'

export const DEFAULT_DOCS_DIR = './data/working/docs/'

/**
 * Write the schema documentation: a README.md index, and per schema module a <id>.md page with
 * the pages of its subschemas in an <id>/ folder. Deprecated properties are left out unless
 * includeDeprecated, which keeps them marked as such. Returns the paths of the README and the pages.
 */
export const writeDocs = async (schemas, outDir = DEFAULT_DOCS_DIR, { includeDeprecated = false } = {}) => {
    const jsonschema2md = await loadQuietly()
    // Remove only what an earlier run wrote for these schema modules, so pages of renamed properties go.
    for (const owned of ['README.md', ...schemas.flatMap(m => [`${m.id}.md`, m.id])]) {
        fs.rmSync(path.join(outDir, owned), { recursive: true, force: true })
    }
    fs.mkdirSync(outDir, { recursive: true })
    await muted(['log'], () => jsonschema2md(
        // A round trip through JSON drops the undefined keys fluent leaves in nested properties.
        schemas.map(m => ({ fileName: `${m.id}.schema.json`, content: (includeDeprecated ? markDeprecated : withoutDeprecated)(JSON.parse(JSON.stringify(m.jsonSchema))) })),
        { outDir, includeReadme: true, layout: 'nested' },
    ))
    return [path.join(outDir, 'README.md'), ...schemas.map(m => path.join(outDir, `${m.id}.md`)).sort()]
}

/** Drop every property marked deprecated, at any depth, along with its place in `required`. */
const withoutDeprecated = (node) => {
    if (Array.isArray(node)) return node.map(withoutDeprecated)
    if (!node || typeof node !== 'object') return node
    const out = Object.fromEntries(Object.entries(node).map(([k, v]) => [k, withoutDeprecated(v)]))
    if (out.properties && typeof out.properties === 'object') {
        const dropped = Object.keys(out.properties).filter(name => out.properties[name]?.deprecated === true)
        if (dropped.length) {
            out.properties = Object.fromEntries(Object.entries(out.properties).filter(([name]) => !dropped.includes(name)))
            if (Array.isArray(out.required)) out.required = out.required.filter(name => !dropped.includes(name))
        }
    }
    return out
}

/** Start the description of every deprecated subschema with "Deprecated.": jsonschema2md ignores the keyword. */
const markDeprecated = (node) => {
    if (Array.isArray(node)) return node.map(markDeprecated)
    if (!node || typeof node !== 'object') return node
    const out = Object.fromEntries(Object.entries(node).map(([k, v]) => [k, markDeprecated(v)]))
    if (out.deprecated === true) out.description = out.description ? `Deprecated. ${out.description}` : 'Deprecated.'
    return out
}

/**
 * jsonschema2md reports its progress on the console and has no option to stop it. Its modules
 * take console.info and console.debug when they load, so load them with those muted; it calls
 * console.log directly, so writeDocs mutes that around each run.
 */
const loadQuietly = async () => {
    const { jsonschema2md } = await muted(['info', 'debug'], () => import('@adobe/jsonschema2md'))
    return jsonschema2md
}

const muted = async (methods, fn) => {
    const saved = methods.map(m => [m, console[m]])
    for (const m of methods) console[m] = () => {}
    try {
        return await fn()
    } finally {
        for (const [m, f] of saved) console[m] = f
    }
}
