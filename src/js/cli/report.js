import { INVALID, SKIPPED, VALID } from './validate.js'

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
            if (!groups.has(key)) groups.set(key, { schema: r.schema, path: e.path, message: e.message, count: 0 })
            groups.get(key).count++
        }
    }
    return [...groups.values()].sort((a, b) => b.count - a.count)
}

export const printReport = (results, { format, onlyInvalid, idFields }) => {
    const shown = onlyInvalid ? results.filter(r => r.status === INVALID) : results
    const summary = summarise(results)
    const errorGroups = groupErrors(results)

    if (format === 'json') {
        console.log(JSON.stringify({ summary, errorGroups, results: shown }, null, 2))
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

    console.log(`\n${summary.valid} valid, ${summary.invalid} invalid, ${summary.skipped} skipped (${summary.total} total)`)
}
