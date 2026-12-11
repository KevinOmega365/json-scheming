import fs from 'fs'
import path from 'path'
import Ajv from 'ajv'

import { loadEnrichment, checkEnrichment } from './enrichment.js'

/*
 * scheming enrich: scaffold the enrichment documents. Every property path of a schema module (or of
 * a shared subschema) without an entry gets a draft one, with up to MAX_EXAMPLES distinct example
 * values taken from the valid config instances and anonymised. Existing entries are never changed.
 */

export const MAX_EXAMPLES = 3
const MAX_EXAMPLE_LENGTH = 200

/** Property names whose values are never harvested: secrets, and everything under an authenticator. */
const SECRET = /pass|secret|token|key|credential|auth/i

const GUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi
const URL_IN_TEXT = /\b([a-z][a-z0-9+.-]*:\/\/)([^\s/?#"'<>]*)([^\s?#"'<>]*)(\?[^\s#"'<>]*)?(#[^\s"'<>]*)?/gi
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g
const ID_SEGMENT = /^(\d{4,}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i

/** The replacement in the case of the matched text: lower, UPPER, or as written. */
const inCaseOf = (match, replacement) =>
    match === match.toLowerCase() ? replacement.toLowerCase()
    : match === match.toUpperCase() && /[A-Z]/.test(match) ? replacement.toUpperCase()
    : replacement

/**
 * Anonymise a string for use as an example: URL hosts (and any credentials) become example.com,
 * query values …, ID-like path segments {id}; e-mail addresses become user@example.com, and GUIDs zeros.
 * Then each [pattern, replacement] of `names` (the config's `anonymize`, for customer and project names)
 * replaces its matches, in their case. Patterns need the g flag.
 */
export const anonymize = (text, names = []) => names.reduce(
    (t, [pattern, replacement]) => t.replace(pattern, m => inCaseOf(m, replacement)),
    anonymizeKnownForms(text),
)

const anonymizeKnownForms = (text) => text
    .replace(URL_IN_TEXT, (_, scheme, _host, pathPart, query = '', hash = '') => {
        const p = pathPart.split('/').map(seg => ID_SEGMENT.test(seg) ? '{id}' : seg).join('/')
        const q = query && '?' + query.slice(1).split('&').map(pair => pair.includes('=') ? `${pair.split('=')[0]}=…` : pair).join('&')
        return `${scheme}example.com${p}${q}${hash}`
    })
    .replace(EMAIL, 'user@example.com')
    .replace(GUID, '00000000-0000-0000-0000-000000000000')

/** A JSON Schema without $id keys, so the same subschema can be compiled more than once. */
const withoutIds = (node) => {
    if (Array.isArray(node)) return node.map(withoutIds)
    if (!node || typeof node !== 'object') return node
    return Object.fromEntries(Object.entries(node).filter(([k]) => k !== '$id').map(([k, v]) => [k, withoutIds(v)]))
}

/** Is `value` an instance of the variant subschema? */
const matcher = () => {
    const ajv = new Ajv({ strict: false })
    const cache = new WeakMap()
    return (variant, value) => {
        if (!cache.has(variant)) cache.set(variant, ajv.compile(withoutIds(variant)))
        return cache.get(variant)(value)
    }
}

/**
 * Every enrichable path of a schema module: the root, every property, object array items, and
 * every variant. A subschema with a shared $id starts its own paths, in the shared document.
 * Yields { doc, path, node, steps } where steps lead from the schema module's root to the node.
 */
function* paths(jsonSchema, sharedIds, moduleId) {
    function* walk(node, doc, p, steps) {
        yield { doc, path: p || '(root)', node, steps }
        const join = (name) => (p ? `${p}.${name}` : name)
        for (const [name, child] of Object.entries(node.properties ?? {})) yield* enter(child, doc, join(name), [...steps, { prop: name }])
        if (node.items && !Array.isArray(node.items) && node.items.type === 'object') yield* enter(node.items, doc, `${p}[]`, [...steps, { items: true }])
        for (const variant of [...(node.oneOf ?? []), ...(node.anyOf ?? [])]) {
            if (variant.title) yield* enter(variant, doc, `${p}<${variant.title}>`, [...steps, { variant }])
        }
    }
    function* enter(node, doc, p, steps) {
        if (sharedIds.has(node.$id)) yield* walk(node, { shared: node.$id.slice(1) }, '', steps)
        else yield* walk(node, doc, p, steps)
    }
    yield* walk(jsonSchema, { module: moduleId }, '', [])
}

/** Every value at the end of `steps` in a config instance; arrays fan out, variants filter. */
function* valuesAt(value, steps, isVariant) {
    if (!steps.length) { yield value; return }
    const [step, ...rest] = steps
    if (step.prop !== undefined) {
        if (value && typeof value === 'object' && !Array.isArray(value) && step.prop in value) yield* valuesAt(value[step.prop], rest, isVariant)
    } else if (step.items) {
        if (Array.isArray(value)) for (const item of value) yield* valuesAt(item, rest, isVariant)
    } else if (isVariant(step.variant, value)) {
        yield* valuesAt(value, rest, isVariant)
    }
}

const docFile = (doc) => (doc.shared ? `shared/${doc.shared}.md` : `${doc.module}.md`)

/**
 * What enrich would add: per enrichment document, the entries for paths it lacks, with examples.
 * `instances` maps a schema module id to its valid config instances.
 * Returns [{ file, title, created, added: [{ path, examples }] }] in schema module order.
 */
export const scaffold = ({ schemas, sharedIds, enrichment, instances, names = [] }) => {
    const isVariant = matcher()
    const docs = new Map()
    for (const m of schemas) {
        for (const { doc, path: p, node, steps } of paths(m.jsonSchema, sharedIds, m.id)) {
            const file = docFile(doc)
            if (!docs.has(file)) {
                const existing = doc.shared ? enrichment.shared.get(doc.shared) : enrichment.modules.get(doc.module)
                const title = doc.shared ? `${node.title ?? doc.shared} (#${doc.shared})` : `${m.jsonSchema.title ?? m.id} (${m.id})`
                docs.set(file, { file, title, created: !existing, have: new Set((existing ?? []).map(e => e.path)), entries: new Map() })
            }
            const d = docs.get(file)
            if (d.have.has(p)) continue
            if (!d.entries.has(p)) d.entries.set(p, { path: p, examples: [] })
            harvest(d.entries.get(p), node, steps, instances.get(m.id) ?? [], isVariant, names)
        }
    }
    return [...docs.values()].map(({ file, title, created, entries }) => ({ file, title, created, added: [...entries.values()] }))
}

/** Add up to MAX_EXAMPLES distinct anonymised scalar values from the instances to the entry. */
const harvest = (entry, node, steps, instances, isVariant, names) => {
    if (node.const !== undefined || steps.some(s => s.prop !== undefined && SECRET.test(s.prop))) return
    const seen = new Set(entry.examples.map(v => JSON.stringify(v)))
    for (const instance of instances) {
        for (const raw of valuesAt(instance, steps, isVariant)) {
            if (entry.examples.length >= MAX_EXAMPLES) return
            if (!['string', 'number', 'boolean'].includes(typeof raw)) continue
            const value = typeof raw === 'string' ? anonymize(raw, names) : raw
            const key = JSON.stringify(value)
            if (key.length > MAX_EXAMPLE_LENGTH || seen.has(key)) continue
            seen.add(key)
            entry.examples.push(value)
        }
    }
}

/** The Markdown of a new draft entry. */
export const renderEntry = ({ path: p, examples }) => [
    `## \`${p}\``,
    '',
    'Status: draft',
    '',
    ...(examples.length ? ['Examples:', ...examples.map(v => `- \`${JSON.stringify(v)}\``), ''] : []),
].join('\n')

const header = (title) => `# ${title}\n\nEnrichment document: see "Enrichment" in the readme and docs/adr/0002.\n`

/**
 * Write the scaffold into the enrichment directory: append to existing documents, create missing
 * ones. Returns the documents with something added.
 */
export const writeScaffold = (dir, scaffolded) => {
    const written = []
    for (const d of scaffolded) {
        if (!d.added.length) continue
        const file = path.join(dir, d.file)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : header(d.title)
        const eol = before.includes('\r\n') ? '\r\n' : '\n'
        const body = d.added.map(renderEntry).join('\n')
        const text = `${before.replace(/(\r?\n)*$/, '')}\n\n${body}`.replace(/\r?\n/g, eol)
        fs.writeFileSync(file, text)
        written.push({ ...d, path: file })
    }
    return written
}

/** Per enrichment document: how many entries are reviewed, draft, and draft without a description. */
export const enrichmentReport = (enrichment) => [
    ...[...enrichment.modules].map(([id, entries]) => [`${id}.md`, entries]),
    ...[...enrichment.shared].map(([key, entries]) => [`shared/${key}.md`, entries]),
].map(([document, entries]) => ({
    document,
    reviewed: entries.filter(e => e.status === 'reviewed').length,
    draft: entries.filter(e => e.status === 'draft').length,
    'no description': entries.filter(e => !e.description).length,
}))

/** Run enrich: scaffold, write, and report. Problems with existing documents are warnings here. */
export const runEnrich = ({ schemas, sharedIds, dir, instances, names = [], log = console.log, warn = console.error }) => {
    const before = loadEnrichment(dir)
    for (const problem of checkEnrichment(schemas, before, { sharedIds })) warn(`Warning: ${problem}`)
    for (const d of writeScaffold(dir, scaffold({ schemas, sharedIds, enrichment: before, instances, names }))) {
        log(`${d.created ? 'Created' : 'Added to'} ${d.path}: ${d.added.length} draft ${d.added.length === 1 ? 'entry' : 'entries'}`)
    }
    const report = enrichmentReport(loadEnrichment(dir))
    log('')
    console.table(report)
    return report
}
