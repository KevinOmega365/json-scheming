import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'
import Ajv from 'ajv'

import { loadSchemas, loadSharedIds, loadSharedGroups } from '../src/js/cli/schema_module.js'

const HELPER = pathToFileURL(path.resolve('src/js/cli/schema_module.js')).href

// Inside the repo so schema modules can resolve fluent-json-schema from node_modules.
const TMP_ROOT = path.resolve('test/.tmp')
fs.mkdirSync(TMP_ROOT, { recursive: true })

/** Write a schema directory: { 'file.js': source } → absolute dir path. */
const schemaDir = (files) => {
    const dir = fs.mkdtempSync(path.join(TMP_ROOT, 'schemas-'))
    for (const [name, source] of Object.entries(files)) {
        const file = path.join(dir, name)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, source)
    }
    return dir
}

/** Source of a schema module file; `schema` is a JS expression over S and strictObject. */
const moduleSource = ({ id, kind, field, required, schema = 'strictObject()' }) => `
import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '${HELPER}'
export default schemaModule({
    id: ${JSON.stringify(id)},
    kind: ${JSON.stringify(kind)},
    field: ${JSON.stringify(field)},
    ${required === undefined ? '' : `required: ${required},`}
    title: 'Test',
    description: 'Test schema module',
    schema: ${schema},
})
`

test('loading fails, naming both files, when two schema modules declare the same root id', async () => {
    const dir = schemaDir({
        'first.js': moduleSource({ id: 'step_same', kind: 'Kind A', field: 'StepConfig' }),
        'second.js': moduleSource({ id: 'step_same', kind: 'Kind B', field: 'StepConfig' }),
    })

    await assert.rejects(loadSchemas(dir), (err) => {
        assert.match(err.message, /step_same/)
        assert.match(err.message, /first\.js/)
        assert.match(err.message, /second\.js/)
        return true
    })
})

test('loading fails, naming both files, when two schema modules claim the same kind and config field', async () => {
    const dir = schemaDir({
        'first.js': moduleSource({ id: 'step_one', kind: 'Kind A', field: 'StepConfig' }),
        'second.js': moduleSource({ id: 'step_two', kind: 'Kind A', field: 'StepConfig' }),
    })

    await assert.rejects(loadSchemas(dir), (err) => {
        assert.match(err.message, /Kind A/)
        assert.match(err.message, /StepConfig/)
        assert.match(err.message, /first\.js/)
        assert.match(err.message, /second\.js/)
        return true
    })
})

test('loading fails, naming the file, when a top-level file is not a schema module', async () => {
    const dir = schemaDir({
        'helper_types.js': `import S from 'fluent-json-schema'\nexport default S.object()\n`,
    })

    await assert.rejects(loadSchemas(dir), /helper_types\.js.*not a schema module/)
})

test('loads each top-level schema module with its kind and config field, ignoring subfolders', async () => {
    const dir = schemaDir({
        'step_thing.js': moduleSource({ id: 'step_thing', kind: 'Thing', field: 'StepConfig' }),
        'auth/helper_types.js': `export default {}\n`,
    })

    const loaded = await loadSchemas(dir)

    assert.deepEqual(
        loaded.map(m => ({ id: m.id, kind: m.kind, field: m.field, required: m.required })),
        [{ id: 'step_thing', kind: 'Thing', field: 'StepConfig', required: true }],
    )
})

test('a schema module can declare that an empty config field is normal', async () => {
    const dir = schemaDir({
        'endpoint_custom.js': moduleSource({ id: 'endpoint_custom', kind: 'Custom', field: 'EndpointConfig', required: false }),
    })

    const [loaded] = await loadSchemas(dir)

    assert.equal(loaded.required, false)
})

const NESTED = `strictObject()
    .prop('Name', S.string())
    .prop('Inner', strictObject().prop('Value', S.string()))`

/** Does `instance` validate against the loaded module's JSON Schema? */
const accepts = (loaded, instance) => new Ajv({ strict: false }).validate(loaded.jsonSchema, instance)

test('a schema module refuses properties it does not declare, at the root and in nested objects', async () => {
    const dir = schemaDir({
        'step_nested.js': moduleSource({ id: 'step_nested', kind: 'Nested', field: 'StepConfig', schema: NESTED }),
    })

    const [loaded] = await loadSchemas(dir)

    assert.equal(accepts(loaded, { Name: 'n', Inner: { Value: 'v' } }), true)
    assert.equal(accepts(loaded, { Name: 'n', Unknown: 1 }), false)
    assert.equal(accepts(loaded, { Name: 'n', Inner: { Value: 'v', Unknown: 1 } }), false)
})

test('with allowAdditional, a schema module accepts undeclared properties at every level', async () => {
    const dir = schemaDir({
        'step_nested.js': moduleSource({ id: 'step_nested', kind: 'Nested', field: 'StepConfig', schema: NESTED }),
    })

    const [loaded] = await loadSchemas(dir, { allowAdditional: true })

    assert.equal(accepts(loaded, { Name: 'n', Unknown: 1, Inner: { Value: 'v', Unknown: 1 } }), true)
})

test('an empty first-pass schema module loads and reports every property as unknown', async () => {
    const dir = schemaDir({
        'step_new.js': moduleSource({ id: 'step_new', kind: 'New', field: 'StepConfig' }),
    })

    const [loaded] = await loadSchemas(dir)

    assert.equal(accepts(loaded, {}), true)
    assert.equal(accepts(loaded, { Anything: 1 }), false)
})

test('a schema module carries its id, title and description on the root, not on its properties', async () => {
    const dir = schemaDir({
        'step_nested.js': moduleSource({ id: 'step_nested', kind: 'Nested', field: 'StepConfig', schema: NESTED }),
    })

    const [loaded] = await loadSchemas(dir)

    assert.equal(loaded.jsonSchema.$id, 'step_nested')
    assert.equal(loaded.jsonSchema.title, 'Test')
    assert.equal(loaded.jsonSchema.description, 'Test schema module')
    assert.equal(loaded.jsonSchema.properties.Inner.title, undefined)
})

test('shared subschemas are the $ids exported from files in subfolders of the schema directory', async () => {
    const dir = schemaDir({
        'step_a.js': moduleSource({ id: 'step_a', kind: 'A', field: 'StepConfig', schema: "strictObject().prop('X', S.object().id('#Local'))" }),
        'auth/types.js': `
import S from 'fluent-json-schema'
export const basic = S.object().id('#Basic')
export const noId = S.object()
export const notASchema = 42
`,
        'paging/deeper/more.js': `
import S from 'fluent-json-schema'
export default S.object().id('#Deep')
`,
    })
    assert.deepEqual([...await loadSharedIds(dir)].sort(), ['#Basic', '#Deep'])
    assert.deepEqual([...await loadSharedGroups(dir)].sort(), [['#Basic', 'types'], ['#Deep', 'more']])
})
