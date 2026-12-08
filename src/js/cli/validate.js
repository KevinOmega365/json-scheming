import Ajv from 'ajv'

export const VALID = 'valid'
export const INVALID = 'invalid'
export const SKIPPED = 'skipped'

const isAbsent = v => v === null || v === undefined || v === ''

/**
 * Check every config instance in every row against the mappings for its kind.
 * Returns one result per (row, mapped field), plus one skipped result for rows
 * whose kind has no mapping at all.
 */
export const validateRows = (rows, { kindField, idFields, schemas, kinds }) => {
    const ajv = new Ajv({ allErrors: true, strict: false })
    const compiled = new Map()
    const validatorFor = (m) => {
        if (!compiled.has(m.schemaPath)) compiled.set(m.schemaPath, ajv.compile(m.jsonSchema))
        return compiled.get(m.schemaPath)
    }

    const results = []
    for (const row of rows) {
        const kind = row[kindField]
        if (kinds?.length && !kinds.includes(kind)) continue

        const id = Object.fromEntries(idFields.map(f => [f, row[f]]))
        const base = { kind, ...id }
        const forKind = schemas.filter(m => m.kind === kind)

        if (forKind.length === 0) {
            results.push({ ...base, field: null, schema: null, status: SKIPPED, reason: 'no mapping for kind', errors: [] })
            continue
        }

        for (const m of forKind) {
            const r = { ...base, field: m.field, schema: m.name }
            const raw = row[m.field]

            if (isAbsent(raw)) {
                results.push(m.required
                    ? { ...r, status: INVALID, reason: 'required config is missing', errors: [{ path: '/', message: `${m.field} is missing` }] }
                    : { ...r, status: SKIPPED, reason: 'optional config is absent', errors: [] })
                continue
            }

            let instance = raw
            if (typeof raw === 'string') {
                try {
                    instance = JSON.parse(raw)
                } catch (e) {
                    results.push({ ...r, status: INVALID, reason: 'parse error', errors: [{ path: '/', message: `parse error: ${e.message}` }] })
                    continue
                }
            }

            const validate = validatorFor(m)
            const ok = validate(instance)
            results.push({
                ...r,
                status: ok ? VALID : INVALID,
                reason: ok ? '' : 'schema mismatch',
                errors: ok ? [] : validate.errors.map(formatError),
            })
        }
    }
    return results
}

const formatError = (e) => {
    let message = e.message
    if (e.keyword === 'additionalProperties') message += `: "${e.params.additionalProperty}"`
    if (e.keyword === 'enum') message += `: ${JSON.stringify(e.params.allowedValues)}`
    return { path: e.instancePath || '/', message }
}
