import { test } from 'node:test'
import assert from 'node:assert/strict'
import S from 'fluent-json-schema'

import { schemaModule, strictObject } from '../src/js/cli/schema_module.js'
import { renderDocs } from '../src/js/cli/docs.js'

const sharedHandler = strictObject()
    .id('#Shared.Handler')
    .title('Shared Handler')
    .description('Hands rows over in batches.')
    .prop('Type', S.string().const('Shared'))
    .prop('Size', S.integer().examples([500]))

const stored = schemaModule({
    id: 'step_stored',
    kind: 'Stored',
    field: 'StepConfig',
    title: 'Stored',
    description: 'Runs a stored procedure.',
    schema: strictObject()
        .prop('Procedure', S.string().required()
            .description('The stored procedure to run. Its schema prefix is optional.\n\nTo confirm: is `dbo.` the default?')
            .examples(['dbo.Run', 'dbo.Other']))
        .prop('Mode', S.string().enum(['FAST', 'SAFE']))
        .prop('Parameters', S.array().items(strictObject().title('Parameter').description('One parameter.')
            .prop('Name', S.string().required().examples(['Domain']))))
        .prop('Handler', S.oneOf([
            sharedHandler,
            strictObject().title('Local Handler').prop('Mode', S.string().examples(['local'])),
        ])),
})

const custom = schemaModule({
    id: 'endpoint_custom',
    kind: 'Custom',
    field: 'EndpointConfig',
    title: 'Custom endpoint',
    description: 'A custom endpoint.',
    schema: strictObject().prop('Handler', S.oneOf([sharedHandler])),
})

const sharedGroups = new Map([['#Shared.Handler', 'handler_types']])
const pages = renderDocs([stored, custom], { sharedGroups })
const page = (name) => pages.get(name) ?? assert.fail(`no page ${name}; pages: ${[...pages.keys()]}`)
const rowOf = (md, name) => md.split('\n').find(l => l.startsWith(`| \`${name}\` |`)) ?? assert.fail(`no row for ${name} in:\n${md}`)

test('docs writes a README, a page per schema module and a page per shared subschema file', () => {
    assert.deepEqual([...pages.keys()], ['README.md', 'endpoint_custom.md', 'step_stored.md', 'shared/handler_types.md'])
})

test('the README links every schema module page, with its kind and config field, and every shared subschema page', () => {
    const readme = page('README.md')
    assert.match(readme, /\| \[Stored\]\(step_stored\.md\) \| `Stored` \| `StepConfig` \|/)
    assert.match(readme, /\[Custom endpoint\]\(endpoint_custom\.md\)/)
    assert.match(readme, /\[Handler types\]\(shared\/handler_types\.md\)/)
})

test('a schema module page has its title, description, kind and config field, and an example config instance', () => {
    const md = page('step_stored.md')
    assert.match(md, /^# Stored\n\nRuns a stored procedure\.\n/)
    assert.match(md, /Kind `Stored`, in config field `StepConfig`\./)
    const example = JSON.parse(md.match(/## Example\n\n```json\n([\s\S]*?)\n```/)[1])
    assert.deepEqual(example, {
        Procedure: 'dbo.Run',
        Parameters: [{ Name: 'Domain' }],
        Handler: { Type: 'Shared', Size: 500 },
    })
})

test('the property table has type, required, the first sentence of the description and an example', () => {
    const md = page('step_stored.md')
    assert.equal(rowOf(md, 'Procedure'), '| `Procedure` | string | yes | The stored procedure to run. ❓ | `dbo.Run` |')
    assert.equal(rowOf(md, 'Mode'), '| `Mode` | `FAST` \\| `SAFE` |  |  |  |')
})

test('the whole of a longer description, and its To confirm question, go under Notes', () => {
    const notes = page('step_stored.md').split('## Notes\n')[1] ?? assert.fail('no Notes section')
    assert.match(notes, /- \*\*`Procedure`\*\*: The stored procedure to run\. Its schema prefix is optional\.\n {2}- ❓ To confirm: is `dbo\.` the default\?/)
})

test('a nested object gets its own table on the page, linked from the property that holds it', () => {
    const md = page('step_stored.md')
    assert.match(rowOf(md, 'Parameters'), /\| array of \[Parameter\]\(#parameter-parameters\) \|/)
    assert.match(md, /### Parameter \(`Parameters\[\]`\)\n\nOne parameter\.\n\n\| Property/)
    assert.equal(rowOf(md, 'Name'), '| `Name` | string | yes |  | `Domain` |')
})

test('a variant declared in the schema module gets a section on its page; a shared one links to its shared subschema page', () => {
    const md = page('step_stored.md')
    assert.match(rowOf(md, 'Handler'), /one of: \[Shared Handler\]\(shared\/handler_types\.md#shared-handler\), \[Local Handler\]\(#local-handler-handler\)/)
    assert.match(md, /### Local Handler \(`Handler`\)\n\n\| Property/)
    assert.doesNotMatch(md, /### Shared Handler/)
})

test('a shared subschema page shows each variant with an example and a table, and links back to the pages that use it', () => {
    const md = page('shared/handler_types.md')
    assert.match(md, /^# Handler types\n/)
    assert.match(md, /Used by: \[Custom endpoint\]\(\.\.\/endpoint_custom\.md\) \(`Handler`\), \[Stored\]\(\.\.\/step_stored\.md\) \(`Handler`\)\./)
    assert.match(md, /## Shared Handler\n\nHands rows over in batches\.\n\n```json\n\{\n {2}"Type": "Shared",\n {2}"Size": 500\n\}\n```/)
    assert.equal(rowOf(md, 'Type'), '| `Type` | `Shared` (fixed) |  |  |  |')
    assert.doesNotMatch(md, /Local Handler/)
})
