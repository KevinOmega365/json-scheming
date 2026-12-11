import { test } from 'node:test'
import assert from 'node:assert/strict'
import S from 'fluent-json-schema'

import { schemaModule, strictObject } from '../src/js/cli/schema_module.js'
import { parseEnrichmentDocument, checkEnrichment, enrichSchemas } from '../src/js/cli/enrichment.js'

const doc = (...lines) => lines.join('\n')

const sharedHandler = strictObject()
    .id('#Shared.Handler')
    .title('Shared Handler')
    .prop('Size', S.integer())

const stored = schemaModule({
    id: 'step_stored',
    kind: 'Stored',
    field: 'StepConfig',
    title: 'Stored',
    description: 'Fixture',
    schema: strictObject()
        .prop('Procedure', S.string().required())
        .prop('Parameters', S.array().items(strictObject().title('Parameter').prop('Name', S.string())))
        .prop('Handler', S.oneOf([
            sharedHandler,
            strictObject().title('Local Handler').prop('Mode', S.string()),
        ])),
})

const sharedIds = new Set(['#Shared.Handler'])

const enrichment = (modules = {}, shared = {}) => ({
    modules: new Map(Object.entries(modules).map(([id, text]) => [id, parseEnrichmentDocument(text, `${id}.md`)])),
    shared: new Map(Object.entries(shared).map(([id, text]) => [id, parseEnrichmentDocument(text, `shared/${id}.md`)])),
})

test('an enrichment document parses into entries keyed by property path', () => {
    const entries = parseEnrichmentDocument(doc(
        '# Stored',
        '',
        'Notes for reviewers are ignored.',
        '',
        '## `(root)`',
        '',
        'Status: reviewed',
        '',
        'Runs a stored procedure.',
        '',
        '## `Parameters[].Name`',
        '',
        'Status: draft',
        'Title: Parameter name',
        'Comment: Matched by name, not position.',
        '',
        'The name of the procedure parameter,',
        'without the `@`.',
        '',
        'Second paragraph.',
        '',
        'Examples:',
        '- `"@From"`',
        '- `5`',
        '- `{"a": 1}`',
    ), 'step_stored.md')

    assert.deepEqual(entries, [
        { path: '(root)', line: 5, status: 'reviewed', description: 'Runs a stored procedure.' },
        {
            path: 'Parameters[].Name',
            line: 11,
            status: 'draft',
            title: 'Parameter name',
            comment: 'Matched by name, not position.',
            description: 'The name of the procedure parameter,\nwithout the `@`.\n\nSecond paragraph.',
            examples: ['@From', 5, { a: 1 }],
        },
    ])
})

test('an entry with an empty description has no description', () => {
    const [entry] = parseEnrichmentDocument(doc('## `Procedure`', '', 'Status: draft'), 'x.md')
    assert.equal(entry.description, undefined)
})

for (const [problem, text, message] of [
    ['an entry without a status', doc('## `Procedure`', '', 'Text.'), /x\.md:1: `Procedure` has no Status/],
    ['an unknown status', doc('## `Procedure`', 'Status: done'), /x\.md:2: Status must be draft or reviewed, got "done"/],
    ['an unknown field', doc('## `Procedure`', 'Status: draft', 'Owner: me'), /x\.md:3: unknown field "Owner"/],
    ['a heading that is not a code span', doc('## Procedure', 'Status: draft'), /x\.md:1: heading must be a property path in backticks/],
    ['the same path twice', doc('## `Procedure`', 'Status: draft', '## `Procedure`', 'Status: draft'), /x\.md:3: `Procedure` already has an entry on line 1/],
    ['an example that is not JSON', doc('## `Procedure`', 'Status: draft', 'Examples:', '- `nope`'), /x\.md:4: example is not JSON/],
    ['text after the examples', doc('## `Procedure`', 'Status: draft', 'Examples:', '- `1`', '', 'More.'), /x\.md:6: only "- `<json>`" examples may follow "Examples:"/],
]) {
    test(`parsing fails on ${problem}, naming the file and line`, () => {
        assert.throws(() => parseEnrichmentDocument(text, 'x.md'), message)
    })
}

test('enrichment merges reviewed entries into the JSON Schema, leaving drafts out', () => {
    const [m] = enrichSchemas([stored], enrichment({
        step_stored: doc(
            '## `(root)`', 'Status: reviewed', '', 'Runs a procedure.', 'Examples:', '- `{"Procedure": "p"}`',
            '## `Procedure`', 'Status: reviewed', 'Title: Procedure name', 'Comment: Schema-qualified.', '', 'The procedure to run.', 'Examples:', '- `"dbo.p"`',
            '## `Parameters[].Name`', 'Status: draft', '', 'Guessed.',
        ),
    }), { sharedIds })

    const s = m.jsonSchema
    assert.equal(s.description, 'Runs a procedure.', 'the root description replaces the schema module one')
    assert.deepEqual(s.examples, [{ Procedure: 'p' }])
    assert.deepEqual(
        { ...s.properties.Procedure },
        { type: 'string', title: 'Procedure name', description: 'The procedure to run.', examples: ['dbo.p'], $comment: 'Schema-qualified.' },
    )
    assert.equal(s.properties.Parameters.items.properties.Name.description, undefined)
    assert.equal(stored.jsonSchema.properties.Procedure.description, undefined, 'the schema module is not changed')
})

test('with includeDrafts, enrichment merges draft entries too', () => {
    const [m] = enrichSchemas([stored], enrichment({
        step_stored: doc('## `Parameters[].Name`', 'Status: draft', '', 'Guessed.'),
    }), { sharedIds, includeDrafts: true })
    assert.equal(m.jsonSchema.properties.Parameters.items.properties.Name.description, 'Guessed.')
})

test('a variant is addressed by its title in angle brackets', () => {
    const [m] = enrichSchemas([stored], enrichment({
        step_stored: doc('## `Handler<Local Handler>.Mode`', 'Status: reviewed', '', 'The mode.'),
    }), { sharedIds })
    assert.equal(m.jsonSchema.properties.Handler.oneOf[1].properties.Mode.description, 'The mode.')
})

test('a shared enrichment document applies wherever its $id appears', () => {
    const [m] = enrichSchemas([stored], enrichment({}, {
        'Shared.Handler': doc('## `(root)`', 'Status: reviewed', '', 'Shared.', '## `Size`', 'Status: reviewed', '', 'How many.'),
    }), { sharedIds })
    const variant = m.jsonSchema.properties.Handler.oneOf[0]
    assert.equal(variant.description, 'Shared.')
    assert.equal(variant.properties.Size.description, 'How many.')
})

test('checking enrichment finds no problems in matching documents', () => {
    assert.deepEqual(checkEnrichment([stored], enrichment(
        { step_stored: doc('## `Handler<Local Handler>`', 'Status: draft') },
        { 'Shared.Handler': doc('## `Size`', 'Status: draft') },
    ), { sharedIds }), [])
})

test('checking enrichment reports orphan entries and documents', () => {
    assert.deepEqual(checkEnrichment([stored], enrichment(
        {
            step_stored: doc(
                '## `Gone`', 'Status: draft',
                '## `Handler<Shared Handler>.Size`', 'Status: draft',
                '## `Procedure[]`', 'Status: draft',
            ),
            step_missing: doc('## `(root)`', 'Status: draft'),
        },
        { 'No.Such': doc('## `(root)`', 'Status: draft') },
    ), { sharedIds }), [
        'step_stored.md:1: `Gone` matches no property in step_stored',
        'step_stored.md:3: `Handler<Shared Handler>.Size` is inside shared subschema #Shared.Handler: describe it in shared/Shared.Handler.md',
        'step_stored.md:5: `Procedure[]` matches no property in step_stored',
        'step_missing.md: no schema module has id step_missing',
        'shared/No.Such.md: no subschema has $id #No.Such',
    ])
})

test('enriching fails on any problem checking would report', () => {
    assert.throws(
        () => enrichSchemas([stored], enrichment({ step_stored: doc('## `Gone`', 'Status: reviewed') }), { sharedIds }),
        /step_stored\.md:1: `Gone` matches no property in step_stored/,
    )
})
