import { INSTANCE, INVALID, SKIPPED, VALID, VALUE } from './validate.js'

const MEMBERS = Symbol('members')

export const summarise = (results) => {
    const count = s => results.filter(r => r.status === s).length
    return { valid: count(VALID), invalid: count(INVALID), skipped: count(SKIPPED), total: results.length }
}

/** Group errors by schema + path + message, so recurring gaps stand out. */
export const groupErrors = (results) => {
    const groups = new Map()
    for (const r of results) {
        for (const e of r.errors) {
            const key = `${r.schema}\u0000${e.path}\u0000${e.message}`
            if (!groups.has(key)) groups.set(key, { schema: r.schema, path: e.path, message: e.message, count: 0, [MEMBERS]: [] })
            const g = groups.get(key)
            g.count++
            g[MEMBERS].push({ result: r, error: e })
        }
    }
    return [...groups.values()].sort((a, b) => b.count - a.count)
}

/** Label an instance by the idFields from the mapping file, or by its row position. */
const labelOf = (result, idFields) => idFields.length
    ? idFields.map(f => `${f}=${result[f]}`).join(' ')
    : `row ${result.row}`

const shuffle = (xs) => {
    const a = [...xs]
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
}

/**
 * Pick up to `count` error examples for a group. Value mode collapses instances
 * sharing the same value; whole mode shows each config instance as is.
 */
const examplesFor = (group, { count, whole, random, idFields }) => {
    let candidates
    if (whole) {
        candidates = group[MEMBERS].map(({ result }) => ({ label: labelOf(result, idFields), instance: result[INSTANCE] }))
    } else {
        const byValue = new Map()
        for (const { result, error } of group[MEMBERS]) {
            const key = JSON.stringify(error[VALUE]) ?? 'undefined'
            if (!byValue.has(key)) byValue.set(key, { value: error[VALUE], labels: [] })
            byValue.get(key).labels.push(labelOf(result, idFields))
        }
        candidates = [...byValue.values()].map(({ value, labels }) => ({
            label: labels.length > 1 ? `${labels[0]} (+${labels.length - 1} more)` : labels[0],
            instances: labels.length,
            value,
        }))
    }
    return (random ? shuffle(candidates) : candidates).slice(0, count)
}

/** Resolve the example options to [{index, group, examples}], or null when examples are off. */
const selectExamples = (errorGroups, { examples, groups, whole, random, idFields }) => {
    if (!examples && !groups?.length) return null
    const count = examples ?? 1
    const indexes = groups?.length ? groups : errorGroups.map((_, i) => i)
    for (const i of indexes) {
        if (!(i >= 0 && i < errorGroups.length)) {
            const range = errorGroups.length ? `0–${errorGroups.length - 1}` : 'there are no error groups'
            throw new Error(`--group ${i} out of range (${range})`)
        }
    }
    return indexes.map(i => ({ index: i, group: errorGroups[i], examples: examplesFor(errorGroups[i], { count, whole, random, idFields }) }))
}

export const printReport = (results, { format, onlyInvalid, idFields, examples }) => {
    const shown = onlyInvalid ? results.filter(r => r.status === INVALID) : results
    const summary = summarise(results)
    const errorGroups = groupErrors(results)
    const selected = selectExamples(errorGroups, { ...examples, idFields })

    if (format === 'json') {
        const groupsOut = selected
            ? errorGroups.map((g, i) => {
                const s = selected.find(x => x.index === i)
                return s ? { ...g, examples: s.examples } : g
            })
            : errorGroups
        console.log(JSON.stringify({ summary, errorGroups: groupsOut, results: shown }, null, 2))
        return
    }

    if (shown.length) {
        console.table(shown.map(r => ({
            Kind: r.kind,
            ...Object.fromEntries(idFields.map(f => [f, r[f]])),
            Field: r.field ?? '',
            Status: r.status,
            Reason: r.reason,
            Errors: r.errors.length,
        })))
    }

    if (errorGroups.length) {
        console.log('\nErrors grouped by path:')
        console.table(errorGroups.map(g => ({ Count: g.count, Schema: g.schema, Path: g.path, Message: g.message })))
    }

    if (selected) {
        for (const { index, group, examples: exs } of selected) {
            console.log(`\n[${index}] ${group.schema} ${group.path}: ${group.message}`)
            for (const ex of exs) {
                console.log(`  -- ${ex.label}`)
                const body = 'instance' in ex ? ex.instance : ex.value
                const text = body === undefined ? '(no value)' : JSON.stringify(body, null, 2)
                console.log(text.replace(/^/gm, '     '))
            }
        }
    }

    console.log(`\n${summary.valid} valid, ${summary.invalid} invalid, ${summary.skipped} skipped (${summary.total} total)`)
}
