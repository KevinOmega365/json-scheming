import fs from 'fs'
import path from 'path'

export const DEFAULT_DOCS_DIR = './data/working/docs/'
const SHARED_DIR = 'shared'

/**
 * Write the schema documentation (docs/adr/0003): a README.md index, a <id>.md page per schema
 * module and a shared/<file>.md page per file of shared subschemas. Each run first removes
 * README.md, the pages of these schema modules and the shared/ folder, and leaves other files
 * alone. Returns the paths written, in the order of renderDocs.
 */
export const writeDocs = (schemas, outDir = DEFAULT_DOCS_DIR, options = {}) => {
    const pages = renderDocs(schemas, options)
    for (const owned of ['README.md', SHARED_DIR, ...schemas.map(m => `${m.id}.md`)]) {
        fs.rmSync(path.join(outDir, owned), { recursive: true, force: true })
    }
    return [...pages].map(([rel, markdown]) => {
        const file = path.join(outDir, ...rel.split('/'))
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, markdown)
        return file
    })
}

/**
 * The pages of the schema documentation as a Map from relative path to Markdown: README.md, then
 * the schema module pages by id, then the shared subschema pages by file name.
 *
 * sharedGroups maps the $id of each shared subschema to the name of the file that exports it
 * (loadSharedGroups): a shared subschema is documented once, on that file's page, and linked from
 * every page that uses it. Deprecated properties are left out unless includeDeprecated, which
 * keeps them, their description starting "Deprecated.".
 */
export const renderDocs = (schemas, { includeDeprecated = false, sharedGroups = new Map() } = {}) => {
    const prepare = includeDeprecated ? markDeprecated : withoutDeprecated
    const modules = [...schemas]
        .sort((a, b) => a.id.localeCompare(b.id))
        // A round trip through JSON drops the undefined keys fluent leaves in nested properties.
        .map(m => ({ ...m, jsonSchema: prepare(JSON.parse(JSON.stringify(m.jsonSchema))) }))
    const shared = collectShared(modules, sharedGroups)

    const pages = new Map([['README.md', readme(modules, [...shared.keys()])]])
    for (const m of modules) pages.set(`${m.id}.md`, modulePage(m, sharedGroups))
    for (const [group, uses] of shared) pages.set(`${SHARED_DIR}/${group}.md`, sharedPage(group, uses, sharedGroups))
    return pages
}

// ---------- pages ----------

const readme = (modules, groups) => lines(
    '# Schema documentation', '',
    'One page per schema module: the shape of the config instances of one kind in one config field.', '',
    '| Schema module | Kind | Config field |',
    '|---|---|---|',
    ...modules.map(m => `| [${cell(m.jsonSchema.title ?? m.id)}](${m.id}.md) | ${cell(code(m.kind))} | ${code(m.field)} |`),
    '',
    ...(groups.length ? [
        '## Shared subschemas', '',
        'Variants used by several schema modules, such as authenticators and paging handlers, documented once.', '',
        ...groups.map(g => `- [${groupTitle(g)}](${SHARED_DIR}/${g}.md)`),
        '',
    ] : []),
)

const modulePage = (m, sharedGroups) => {
    const page = newPage(sharedGroups, { sharedHref: (g) => `${SHARED_DIR}/${g}.md` })
    const { text } = describe(m.jsonSchema)
    page.out.push(`# ${m.jsonSchema.title ?? m.id}`, '')
    if (text) page.out.push(text, '')
    page.out.push(`Kind ${code(m.kind)}, in config field ${code(m.field)}.`, '')
    page.out.push('## Example', '', exampleBlock(m.jsonSchema), '', '## Properties', '')
    objectBody(m.jsonSchema, '', page)
    flushNotes(page, '##')
    return lines(...page.out)
}

const sharedPage = (group, { variants, usedBy }, sharedGroups) => {
    const page = newPage(sharedGroups, { sharedHref: (g) => g === group ? '' : `${g}.md` })
    page.out.push(`# ${groupTitle(group)}`, '', `Used by: ${usedBy.join(', ')}.`, '')
    for (const v of variants) {
        const fixed = Object.values(v.properties ?? {}).find(p => p.const !== undefined)
        page.out.push(`- [${v.title}](#${slug(v.title)})${fixed ? `: ${code(fixed.const)}` : ''}`)
    }
    page.out.push('')
    for (const v of variants) {
        const { text } = describe(v)
        page.out.push(`## ${v.title}`, '')
        if (text) page.out.push(text, '')
        page.out.push(exampleBlock(v), '')
        objectBody(v, '', page)
        flushNotes(page, '###')
    }
    return lines(...page.out)
}

/** The shared subschemas the modules use, by file: each variant once, and where it is used. */
const collectShared = (modules, sharedGroups) => {
    const shared = new Map()
    for (const m of modules) {
        const walk = (node, at) => {
            if (!node || typeof node !== 'object') return
            const group = sharedGroups.get(node.$id)
            if (group) {
                if (!shared.has(group)) shared.set(group, { byTitle: new Map(), usedBy: new Set() })
                shared.get(group).byTitle.set(node.title ?? node.$id, node)
                shared.get(group).usedBy.add(`[${m.jsonSchema.title ?? m.id}](../${m.id}.md) (${code(at)})`)
            }
            for (const [name, p] of Object.entries(node.properties ?? {})) walk(p, `${at}${at ? '.' : ''}${name}`)
            if (node.items) walk(node.items, `${at}[]`)
            for (const v of node.oneOf ?? []) walk(v, at)
        }
        walk(m.jsonSchema, '')
    }
    return new Map([...shared].sort(([a], [b]) => a.localeCompare(b))
        .map(([g, { byTitle, usedBy }]) => [g, { variants: [...byTitle.values()], usedBy: [...usedBy] }]))
}

// ---------- objects: a property table, then a section per nested object ----------

const newPage = (sharedGroups, { sharedHref }) => ({ out: [], notes: [], sharedGroups, sharedHref })

const objectBody = (node, at, page) => {
    page.out.push('| Property | Type | Required | Summary | Example |', '|---|---|---|---|---|')
    for (const [name, p] of Object.entries(node.properties ?? {})) {
        const { text, confirm } = describe(p)
        const summary = [firstSentence(text), confirm && '❓'].filter(Boolean).join(' ')
        const example = p.examples?.length ? code(p.examples[0]) : ''
        page.out.push(`| ${code(name)} | ${cell(typeOf(p, at + name, page))} | ${node.required?.includes(name) ? 'yes' : ''} | ${cell(summary)} | ${cell(example)} |`)
        if (confirm || text !== firstSentence(text)) {
            page.notes.push(`- **${code(at + name)}**: ${text}`)
            if (confirm) page.notes.push(`  - ❓ To confirm: ${confirm}`)
        }
    }
    page.out.push('')
    for (const [name, p] of Object.entries(node.properties ?? {})) {
        for (const child of localObjects(p, at + name, page)) {
            page.out.push(`### ${child.heading}`, '')
            const { text } = describe(child.node)
            if (text) page.out.push(text, '')
            objectBody(child.node, `${child.at}.`, page)
        }
    }
}

/** The objects inside a property that get a section on this page: not shared, with properties. */
const localObjects = (p, at, page) => {
    const isLocal = (n) => n && !page.sharedGroups.has(n.$id) && n.properties
    if (p.oneOf) return p.oneOf.filter(isLocal).map(v => ({ node: v, at, heading: heading(v, at) }))
    if (p.items && isLocal(p.items)) return [{ node: p.items, at: `${at}[]`, heading: heading(p.items, `${at}[]`) }]
    if (isLocal(p)) return [{ node: p, at, heading: heading(p, at) }]
    return []
}

const heading = (node, at) => `${node.title ?? at} (${code(at)})`

/** A link to where an object is documented: its section on this page, or its shared subschema page. */
const linkTo = (node, at, page) => {
    const group = page.sharedGroups.get(node.$id)
    const label = node.title ?? node.$id ?? at
    if (group) return `[${label}](${page.sharedHref(group)}#${slug(label)})`
    return node.properties ? `[${label}](#${slug(heading(node, at))})` : label
}

const typeOf = (p, at, page) => {
    if (p.const !== undefined) return `${code(p.const)} (fixed)`
    if (p.enum) return p.enum.map(code).join(' | ')
    if (p.oneOf) return `one of: ${p.oneOf.map(v => linkTo(v, at, page)).join(', ')}`
    if (p.type === 'array') {
        if (!p.items) return 'array'
        return `array of ${p.items.type === 'object' ? linkTo(p.items, `${at}[]`, page) : p.items.type}`
    }
    if (p.type === 'object' && !p.properties && p.additionalProperties && typeof p.additionalProperties === 'object') {
        return `map of name → ${p.additionalProperties.type ?? 'any'}`
    }
    if (p.type === 'object') return page.sharedGroups.has(p.$id) || p.properties ? linkTo(p, at, page) : 'object'
    return Array.isArray(p.type) ? p.type.join(' or ') : p.type ?? 'any'
}

const flushNotes = (page, level) => {
    if (page.notes.length) page.out.push(`${level} Notes`, '', ...page.notes, '')
    page.notes = []
}

// ---------- example config instance ----------

/** An example config instance: the first example, const or variant of every property that has one, and every required property. */
const exampleOf = (n) => {
    if (n.const !== undefined) return n.const
    if (n.examples?.length) return n.examples[0]
    if (n.oneOf?.length) return exampleOf(n.oneOf[0])
    if (n.type === 'array') return n.items ? [exampleOf(n.items)] : []
    if (n.type === 'object' || n.properties) {
        const out = {}
        for (const [name, p] of Object.entries(n.properties ?? {})) {
            const shown = n.required?.includes(name) || p.const !== undefined || p.examples?.length || p.oneOf || p.items || p.properties
            if (shown) out[name] = exampleOf(p)
        }
        return out
    }
    return { string: '…', integer: 0, number: 0, boolean: false }[n.type] ?? null
}

const exampleBlock = (n) => '```json\n' + JSON.stringify(exampleOf(n), null, 2) + '\n```'

// ---------- text ----------

/** Split a description into its text and the "To confirm:" question a draft may end with. */
const describe = (node) => {
    const [text, confirm] = (node.description ?? '').split(/\n\nTo confirm:\s*/)
    return { text: text.trim(), confirm: confirm?.trim() }
}

/** The first sentence of the first paragraph: up to a full stop followed by a capital, or its end. */
const firstSentence = (text) => {
    const para = text.split(/\n\n/)[0]
    return (para.match(/^[\s\S]*?[.!?](?=\s+[A-Z]|\s*$)/)?.[0] ?? para).trim()
}

const code = (v) => '`' + (typeof v === 'string' ? v : JSON.stringify(v)) + '`'
const cell = (s) => s.replaceAll('|', '\\|').replaceAll('\n\n', '<br>').replaceAll('\n', ' ')
/** The anchor GitHub and VS Code give a heading. */
const slug = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
const groupTitle = (group) => group.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase())
const lines = (...ls) => ls.join('\n')

// ---------- deprecated properties ----------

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

/** Start the description of every deprecated subschema with "Deprecated.". */
const markDeprecated = (node) => {
    if (Array.isArray(node)) return node.map(markDeprecated)
    if (!node || typeof node !== 'object') return node
    const out = Object.fromEntries(Object.entries(node).map(([k, v]) => [k, markDeprecated(v)]))
    if (out.deprecated === true) out.description = out.description ? `Deprecated. ${out.description}` : 'Deprecated.'
    return out
}
