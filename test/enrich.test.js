import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import S from 'fluent-json-schema'

import { schemaModule, strictObject } from '../src/js/cli/schema_module.js'
import { parseEnrichmentDocument, NO_ENRICHMENT } from '../src/js/cli/enrichment.js'
import { anonymize, scaffold } from '../src/js/cli/enrich.js'

for (const [what, input, expected] of [
    ['a URL host, query values and ID-like path segments', 'https://api.acme.no:8443/v2/projects/123456/items/8c6f9e3a-1b2c-4d5e-8f90-123456789abc?filter=open&key=abc#top',
        'https://example.com/v2/projects/{id}/items/{id}?filter=…&key=…#top'],
    ['a URL inside text, keeping templates in its path', 'GET https://acme.no/api/{{Date}}/list then stop', 'GET https://example.com/api/{{Date}}/list then stop'],
    ['credentials in a URL', 'sftp://user:pw@ftp.acme.no/in', 'sftp://example.com/in'],
    ['an e-mail address', 'Send to kari.nordmann@acme.no.', 'Send to user@example.com.'],
    ['a GUID outside a URL', 'Ref 8C6F9E3A-1B2C-4D5E-8F90-123456789ABC', 'Ref 00000000-0000-0000-0000-000000000000'],
    ['nothing in plain text', 'dbo.lstp_Import', 'dbo.lstp_Import'],
]) {
    test(`anonymize replaces ${what}`, () => {
        assert.equal(anonymize(input), expected)
    })
}

const added = (result, file) => result.find(d => d.file === file)?.added.map(e => [e.path, e.examples])

const NAMES = [
    [/aker[\s_-]?bp/gi, 'GloboCorp'],
    [/(?<![a-z])nov(?![a-z])/gi, 'Acme'],
    [/(?<=\/)VAL(?=\/)/g, 'OLY'],
]

for (const [what, input, expected] of [
    ['a name inside an identifier, in its case', 'G:\\SFTP\\AkerBP\\MIPS and dts_akerbp_temp and AKER_BP', 'G:\\SFTP\\GloboCorp\\MIPS and dts_globocorp_temp and GLOBOCORP'],
    ['a name in the path of a URL', 'https://acme.no/akerbpprim/p6ws/', 'https://example.com/globocorpprim/p6ws/'],
    ['a name only where its rule allows', 'NOV_CMS in November', 'ACME_CMS in November'],
    ['a code only as a path segment', 'objects/VAL/tags and CHECKSHEET_VAL_D', 'objects/OLY/tags and CHECKSHEET_VAL_D'],
]) {
    test(`anonymize with names replaces ${what}`, () => {
        assert.equal(anonymize(input, NAMES), expected)
    })
}

test('scaffold anonymises names in examples', () => {
    const m = schemaModule({ id: 'step_x', kind: 'X', field: 'StepConfig', title: 'X', description: 'X', schema: strictObject().prop('Folder', S.string()) })
    const result = scaffold({ schemas: [m], sharedIds: new Set(), enrichment: NO_ENRICHMENT, instances: new Map([['step_x', [{ Folder: 'G:/SFTP/akerbp' }]]]), names: NAMES })
    assert.deepEqual(added(result, 'step_x.md'), [['(root)', []], ['Folder', ['G:/SFTP/globocorp']]])
})

const handler = strictObject().id('#Shared.Handler').title('Shared Handler').prop('Size', S.integer())

const stored = schemaModule({
    id: 'step_stored',
    kind: 'Stored',
    field: 'StepConfig',
    title: 'Stored',
    description: 'Fixture',
    schema: strictObject()
        .prop('Procedure', S.string().required())
        .prop('Url', S.string())
        .prop('Password', S.string())
        .prop('Type', S.string().const('Stored'))
        .prop('Parameters', S.array().items(strictObject().title('Parameter').prop('Name', S.string()).prop('Value', S.string())))
        .prop('Handler', S.oneOf([
            handler,
            strictObject().title('Local Handler').prop('Mode', S.string().required()),
        ])),
})

const instances = new Map([['step_stored', [
    { Procedure: 'dbo.a', Url: 'https://acme.no/x', Password: 'hunter2', Type: 'Stored', Parameters: [{ Name: 'From', Value: '1' }, { Name: 'To' }], Handler: { Size: 10 } },
    { Procedure: 'dbo.b', Handler: { Mode: 'fast' } },
    { Procedure: 'dbo.a', Handler: { Size: 20 } },
    { Procedure: 'dbo.c' },
    { Procedure: 'dbo.d' },
]]])

const sharedIds = new Set(['#Shared.Handler'])

test('scaffold adds an entry for every path without one, with up to 3 distinct anonymised examples', () => {
    const result = scaffold({ schemas: [stored], sharedIds, enrichment: NO_ENRICHMENT, instances })

    assert.deepEqual(added(result, 'step_stored.md'), [
        ['(root)', []],
        ['Procedure', ['dbo.a', 'dbo.b', 'dbo.c']],
        ['Url', ['https://example.com/x']],
        ['Password', []],
        ['Type', []],
        ['Parameters', []],
        ['Parameters[]', []],
        ['Parameters[].Name', ['From', 'To']],
        ['Parameters[].Value', ['1']],
        ['Handler', []],
        ['Handler<Local Handler>', []],
        ['Handler<Local Handler>.Mode', ['fast']],
    ])
    assert.deepEqual(added(result, 'shared/Shared.Handler.md'), [
        ['(root)', []],
        ['Size', [10, 20]],
    ])
    assert.ok(result.every(d => d.created))
})

test('scaffold leaves paths that already have an entry alone', () => {
    const enrichment = {
        modules: new Map([['step_stored', parseEnrichmentDocument('## `Procedure`\nStatus: reviewed\n\nKept.', 'step_stored.md')]]),
        shared: new Map(),
    }
    const result = scaffold({ schemas: [stored], sharedIds, enrichment, instances })
    const doc = result.find(d => d.file === 'step_stored.md')

    assert.equal(doc.created, false)
    assert.ok(!doc.added.some(e => e.path === 'Procedure'))
    assert.ok(doc.added.some(e => e.path === 'Url'))
})

test('scaffold harvests no examples under an authenticator', () => {
    const endpoint = schemaModule({
        id: 'endpoint_rest', kind: 'Rest', field: 'EndpointConfig', title: 'Rest', description: 'Fixture',
        schema: strictObject().prop('AuthenticationHandlerConfig', strictObject().title('Auth').prop('Realm', S.string())),
    })
    const result = scaffold({
        schemas: [endpoint], sharedIds: new Set(), enrichment: NO_ENRICHMENT,
        instances: new Map([['endpoint_rest', [{ AuthenticationHandlerConfig: { Realm: 'acme' } }]]]),
    })
    assert.deepEqual(added(result, 'endpoint_rest.md').find(([p]) => p === 'AuthenticationHandlerConfig.Realm'), ['AuthenticationHandlerConfig.Realm', []])
})

// The command, against a copy of the CLI fixture's enrichment documents.
const BIN = path.resolve('bin/scheming.js')
const FIXTURE = path.resolve('test/fixtures/cli')

test('enrich appends missing entries as drafts, creates missing documents, keeps existing entries, and reports', () => {
    const dir = path.resolve('test/.tmp/enrich')
    fs.rmSync(dir, { recursive: true, force: true })
    fs.cpSync(path.join(FIXTURE, 'enrichment'), path.join(dir, 'enrichment'), { recursive: true })
    const config = path.join(dir, 'scheming.config.js')
    fs.writeFileSync(config, `export default ${JSON.stringify({
        input: path.join(FIXTURE, 'input.json'),
        kindField: 'StepType',
        idFields: ['StepRef'],
        schemas: path.join(FIXTURE, 'schemas'),
        enrichment: './enrichment',
    })}\n`)
    const before = fs.readFileSync(path.join(dir, 'enrichment', 'step_stored.md'), 'utf8')

    const run = spawnSync(process.execPath, [BIN, 'enrich', '--config', config], { encoding: 'utf8' })

    assert.equal(run.status, 0, run.stderr)
    const after = fs.readFileSync(path.join(dir, 'enrichment', 'step_stored.md'), 'utf8')
    assert.ok(after.startsWith(before), 'existing entries are kept as they were')
    assert.deepEqual(parseEnrichmentDocument(after, 'step_stored.md').map(e => [e.path, e.status]), [
        ['Procedure', 'reviewed'],
        ['(root)', 'draft'],
        ['OldProcedure', 'draft'],
        ['Handler', 'draft'],
    ])
    assert.deepEqual(parseEnrichmentDocument(fs.readFileSync(path.join(dir, 'enrichment', 'endpoint_custom.md'), 'utf8'), 'x').map(e => e.path), ['(root)'])
    assert.deepEqual(parseEnrichmentDocument(fs.readFileSync(path.join(dir, 'enrichment', 'shared', 'Fixture.Handler.md'), 'utf8'), 'x').map(e => e.path), ['Size', '(root)'])
    assert.match(run.stdout, /step_stored\.md/)
    assert.match(run.stdout, /reviewed/i)
})
