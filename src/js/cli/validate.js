import Ajv from 'ajv'

export const VALID = 'valid'
export const INVALID = 'invalid'
export const SKIPPED = 'skipped'

/** Hidden (non-serialised) keys: the parsed config instance on a result, the value at an error's path. */
export const INSTANCE = Symbol('instance')
export const VALUE = Symbol('value')

const isAbsent = v => v === null || v === undefined || v === ''

/**
 * Check every config instance in every row against the schema modules for its kind.
 * Returns one result per (row, mapped field), one skipped result for rows whose
 * kind has no schema module at all, and one skipped result per filled config
 * field that has no schema module for the row's kind.
 */
export const validateRows = (rows, { kindField, idFields, schemas, kinds }) => {
    const ajv = new Ajv({ allErrors: true, strict: false })
    const compiled = new Map()
    const validatorFor = (m) => {
        if (!compiled.has(m.id)) compiled.set(m.id, ajv.compile(m.jsonSchema))
        return compiled.get(m.id)
    }
    // The config fields are the ones some schema module targets.
    const configFields = [...new Set(schemas.map(m => m.field))]

    const results = []
    for (const [rowIndex, row] of rows.entries()) {
        const kind = row[kindField]
        if (kinds?.length && !kinds.includes(kind)) continue

        const id = Object.fromEntries(idFields.map(f => [f, row[f]]))
        const base = { kind, ...id, row: rowIndex }
        const forKind = schemas.filter(m => m.kind === kind)

        if (forKind.length === 0) {
            results.push({ ...base, field: null, schema: null, status: SKIPPED, reason: 'no schema module for kind', errors: [] })
            continue
        }

        for (const m of forKind) {
            const r = { ...base, field: m.field, schema: m.id }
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
                    results.push({ ...r, [INSTANCE]: raw, status: INVALID, reason: 'parse error', errors: [{ path: '/', message: `parse error: ${e.message}`, [VALUE]: raw }] })
                    continue
                }
            }

            const validate = validatorFor(m)
            const ok = validate(instance)
            results.push({
                ...r,
                [INSTANCE]: instance,
                status: ok ? VALID : INVALID,
                reason: ok ? '' : 'schema mismatch',
                errors: ok ? [] : validate.errors.map(e => formatError(e, instance)),
            })
        }

        for (const field of configFields) {
            if (forKind.some(m => m.field === field) || isAbsent(row[field])) continue
            results.push({ ...base, field, schema: null, status: SKIPPED, reason: 'no schema module for config field', errors: [] })
        }
    }
    return results
}

/** Resolve a JSON pointer against an instance. */
const valueAt = (instance, pointer) => {
    if (!pointer || pointer === '/') return instance
    let node = instance
    for (const part of pointer.split('/').slice(1)) {
        if (node === null || typeof node !== 'object') return undefined
        node = node[part.replace(/~1/g, '/').replace(/~0/g, '~')]
    }
    return node
}

const formatError = (e, instance) => {
    let message = e.message
    if (e.keyword === 'additionalProperties') message += `: "${e.params.additionalProperty}"`
    if (e.keyword === 'enum') message += `: ${JSON.stringify(e.params.allowedValues)}`
    // For an undeclared property, the interesting value is the property itself, not its parent.
    let value = valueAt(instance, e.instancePath)
    if (e.keyword === 'additionalProperties' && value && typeof value === 'object') {
        value = { [e.params.additionalProperty]: value[e.params.additionalProperty] }
    }
    return { path: e.instancePath || '/', message, [VALUE]: value }
}
