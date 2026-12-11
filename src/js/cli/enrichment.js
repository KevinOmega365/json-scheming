import fs from 'fs'
import path from 'path'

/*
 * Enrichment documents: Markdown files of human-facing annotations, merged into the JSON Schema
 * of a schema module at emit and docs time (docs/adr/0002). One per schema module, <id>.md, and
 * one per shared subschema, shared/<$id without #>.md. Each entry:
 *
 *   ## `Parameters[].Name`          property path: (root), Name, A.B, A[] (array items), A<Title> (variant)
 *   Status: draft|reviewed          then optional Title: and Comment: ($comment) lines
 *
 *   Description, any Markdown, until the end of the entry or an "Examples:" line.
 *
 *   Examples:
 *   - `"a JSON value"`
 *
 * Text before the first ## heading is free, for notes to reviewers.
 */

export const STATUSES = ['draft', 'reviewed']
const FIELDS = { Status: 'status', Title: 'title', Comment: 'comment' }

/** Parse an enrichment document into its entries. Fails on anything it does not recognise, naming file and line. */
export const parseEnrichmentDocument = (text, file) => {
    const fail = (line, message) => { throw new Error(`${file}:${line}: ${message}`) }
    const entries = []
    const seen = new Map()
    let entry = null
    let phase = null // fields | description | examples
    let description = []

    const close = () => {
        if (!entry) return
        if (!entry.status) fail(entry.line, `\`${entry.path}\` has no Status`)
        const text = description.join('\n').trim()
        if (text) entry.description = text
        entries.push(entry)
    }

    text.split(/\r?\n/).forEach((raw, i) => {
        const line = i + 1
        if (raw.startsWith('## ')) {
            close()
            const m = raw.match(/^## `([^`]+)`\s*$/)
            if (!m) fail(line, 'heading must be a property path in backticks, e.g. ## `Name`')
            const p = m[1].trim()
            if (seen.has(p)) fail(line, `\`${p}\` already has an entry on line ${seen.get(p)}`)
            seen.set(p, line)
            entry = { path: p, line }
            phase = 'fields'
            description = []
            return
        }
        if (!entry) return
        if (/^Examples:\s*$/.test(raw)) {
            entry.examples = []
            phase = 'examples'
            return
        }
        if (phase === 'examples') {
            if (!raw.trim()) return
            if (!raw.startsWith('- ')) fail(line, 'only "- `<json>`" examples may follow "Examples:"')
            const m = raw.match(/^- (`+)(.*?)\1\s*$/)
            try {
                if (!m) throw new Error()
                entry.examples.push(JSON.parse(m[2].trim()))
            } catch {
                fail(line, 'example is not JSON in backticks, e.g. - `"text"` or - `42`')
            }
            return
        }
        if (phase === 'fields') {
            if (!raw.trim()) return
            const m = raw.match(/^([A-Z][A-Za-z]*):\s*(.*)$/)
            if (m) {
                const key = FIELDS[m[1]]
                if (!key) fail(line, `unknown field "${m[1]}" (expected ${Object.keys(FIELDS).join(', ')})`)
                const value = m[2].trim()
                if (key === 'status' && !STATUSES.includes(value)) fail(line, `Status must be ${STATUSES.join(' or ')}, got "${value}"`)
                entry[key] = value
                return
            }
            phase = 'description'
        }
        description.push(raw)
    })
    close()
    return entries
}

/** Read the enrichment documents in `dir`: <id>.md per schema module, shared/<id>.md per shared subschema. */
export const loadEnrichment = (dir) => {
    const read = (sub) => {
        const folder = path.join(dir, sub)
        if (!fs.existsSync(folder)) return new Map()
        return new Map(fs.readdirSync(folder, { withFileTypes: true })
            .filter(e => e.isFile() && e.name.endsWith('.md'))
            .map(e => e.name)
            .sort()
            .map(name => {
                const label = path.posix.join(sub, name)
                return [name.slice(0, -3), parseEnrichmentDocument(fs.readFileSync(path.join(folder, name), 'utf8'), label)]
            }))
    }
    return { modules: read(''), shared: read('shared') }
}

export const NO_ENRICHMENT = { modules: new Map(), shared: new Map() }

/** Split a property path into steps: { prop }, { items: true } or { variant }. (root) is no steps. */
export const parsePath = (p) => {
    if (p === '(root)') return []
    const steps = []
    const token = /\.?([^.[\]<>]+)|\[\]|<([^>]+)>/y
    while (token.lastIndex < p.length) {
        const at = token.lastIndex
        const m = token.exec(p)
        if (!m || (m[1] !== undefined && at > 0 && p[at] !== '.') || (m[1] !== undefined && at === 0 && p[0] === '.')) return null
        if (m[1] !== undefined) steps.push({ prop: m[1] })
        else if (m[2] !== undefined) steps.push({ variant: m[2] })
        else steps.push({ items: true })
    }
    return steps
}

/** Follow a step from a subschema, or undefined. */
const follow = (node, step) => {
    if (step.prop !== undefined) return node?.properties?.[step.prop]
    if (step.items) return node?.items && !Array.isArray(node.items) ? node.items : undefined
    return [...(node?.oneOf ?? []), ...(node?.anyOf ?? [])].find(v => v.title === step.variant)
}

/** Every subschema with the given $id. */
const withId = (node, id, found = []) => {
    if (Array.isArray(node)) node.forEach(n => withId(n, id, found))
    else if (node && typeof node === 'object') {
        if (node.$id === id) found.push(node)
        Object.values(node).forEach(v => withId(v, id, found))
    }
    return found
}

const sharedFile = (key) => `shared/${key}.md`

/**
 * Resolve every entry of the enrichment to the subschemas it annotates.
 * Returns { problems, targets: [{ entry, nodes }] } against the given JSON Schemas.
 */
const resolve = (schemas, enrichment, sharedIds) => {
    const problems = []
    const targets = []
    const byId = new Map(schemas.map(m => [m.id, m]))

    for (const [id, entries] of enrichment.modules) {
        const m = byId.get(id)
        if (!m) { problems.push(`${id}.md: no schema module has id ${id}`); continue }
        for (const entry of entries) {
            const steps = parsePath(entry.path)
            let node = m.jsonSchema
            let shared = null
            for (const step of steps ?? []) {
                node = follow(node, step)
                if (!node) break
                if (sharedIds.has(node.$id)) { shared = node.$id; break }
            }
            const where = `${id}.md:${entry.line}: \`${entry.path}\``
            if (shared) problems.push(`${where} is inside shared subschema ${shared}: describe it in ${sharedFile(shared.slice(1))}`)
            else if (!steps || !node) problems.push(`${where} matches no property in ${id}`)
            else targets.push({ entry, nodes: [node] })
        }
    }

    for (const [key, entries] of enrichment.shared) {
        const roots = schemas.flatMap(m => withId(m.jsonSchema, `#${key}`))
        if (!roots.length) { problems.push(`${sharedFile(key)}: no subschema has $id #${key}`); continue }
        for (const entry of entries) {
            const steps = parsePath(entry.path)
            const nodes = steps ? roots.map(r => steps.reduce((n, s) => n && follow(n, s), r)) : []
            if (!nodes.length || nodes.some(n => !n)) problems.push(`${sharedFile(key)}:${entry.line}: \`${entry.path}\` matches no property in #${key}`)
            else targets.push({ entry, nodes })
        }
    }
    return { problems, targets }
}

/** Problems with the enrichment documents: orphan documents and entries, and entries that belong in a shared document. */
export const checkEnrichment = (schemas, enrichment, { sharedIds = new Set() } = {}) =>
    resolve(schemas, enrichment, sharedIds).problems

/**
 * Schema modules with their enrichment merged into a copy of their JSON Schema: reviewed entries,
 * and draft ones too with includeDrafts. Fails on any problem checkEnrichment reports.
 */
export const enrichSchemas = (schemas, enrichment, { sharedIds = new Set(), includeDrafts = false } = {}) => {
    // A round trip through JSON copies the schema and drops the undefined keys fluent leaves behind.
    const copies = schemas.map(m => ({ ...m, jsonSchema: JSON.parse(JSON.stringify(m.jsonSchema)) }))
    const { problems, targets } = resolve(copies, enrichment, sharedIds)
    if (problems.length) throw new Error(`Enrichment documents do not match the schema modules:\n  ${problems.join('\n  ')}`)
    for (const { entry, nodes } of targets) {
        if (entry.status !== 'reviewed' && !includeDrafts) continue
        for (const node of nodes) {
            if (entry.title) node.title = entry.title
            if (entry.description) node.description = entry.description
            if (entry.examples?.length) node.examples = entry.examples
            if (entry.comment) node.$comment = entry.comment
        }
    }
    return copies
}
