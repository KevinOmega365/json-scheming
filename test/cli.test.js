import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'child_process'
import path from 'path'
import fs from 'fs'

const BIN = path.resolve('bin/scheming.js')
const FIXTURE = path.resolve('test/fixtures/cli')

/** Run `scheming validate --format json` against the CLI fixture. */
const validate = () => {
    const run = spawnSync(process.execPath, [BIN, 'validate', '--format', 'json', '--config', path.join(FIXTURE, 'scheming.config.js')], { encoding: 'utf8' })
    return { code: run.status, stderr: run.stderr, report: run.stdout ? JSON.parse(run.stdout) : null }
}

const byRef = (report, ref) => report.results.find(r => r.StepRef === ref)

test('validate names schemas by root id and exits 1 when a config instance is invalid', () => {
    const { code, report, stderr } = validate()

    assert.equal(code, 1, stderr)
    assert.equal(byRef(report, 'ok').status, 'valid')
    assert.equal(byRef(report, 'extra').status, 'invalid')
    assert.deepEqual(report.errorGroups.map(g => g.schema), ['step_stored'])
})

test('validate skips a kind with no schema module, and an empty config field its module allows', () => {
    const { report, stderr } = validate()

    assert.ok(report, stderr)
    assert.equal(byRef(report, 'unknown').status, 'skipped')
    assert.equal(byRef(report, 'unknown').reason, 'no schema module for kind')
    assert.equal(byRef(report, 'custom').status, 'skipped')
})

test('validate skips a filled config field that has no schema module, even when its kind has one for another config field', () => {
    const { report, stderr } = validate()

    assert.ok(report, stderr)
    const custom = report.results.filter(r => r.StepRef === 'custom')
    assert.deepEqual(custom.map(r => [r.field, r.status, r.reason]), [
        ['EndpointConfig', 'skipped', 'optional config is absent'],
        ['StepConfig', 'skipped', 'no schema module for config field'],
    ])
})

const TMP = path.resolve('test/.tmp')

/** Run `scheming docs` against the CLI fixture into a fresh folder under test/.tmp. */
const docs = (outName, ...args) => {
    const out = path.join(TMP, outName)
    const run = spawnSync(process.execPath, [BIN, 'docs', '--config', path.join(FIXTURE, 'scheming.config.js'), '-o', out, ...args], { encoding: 'utf8' })
    return { code: run.status, stdout: run.stdout, stderr: run.stderr, out }
}

const freshDir = (name) => {
    const dir = path.join(TMP, name)
    fs.rmSync(dir, { recursive: true, force: true })
    return dir
}

test('docs writes a README index, a page per schema module and a page per shared subschema file, and lists them', () => {
    freshDir('docs-layout')
    const { code, stdout, stderr, out } = docs('docs-layout')

    assert.equal(code, 0, stderr)
    const readme = fs.readFileSync(path.join(out, 'README.md'), 'utf8')
    assert.match(readme, /\[Stored\]\(step_stored\.md\)/)
    assert.match(readme, /\[Custom endpoint\]\(endpoint_custom\.md\)/)
    assert.match(readme, /\[Handler types\]\(shared\/handler_types\.md\)/)
    assert.match(fs.readFileSync(path.join(out, 'step_stored.md'), 'utf8'), /\| `Procedure` \| string \| yes \|/)
    assert.match(fs.readFileSync(path.join(out, 'shared', 'handler_types.md'), 'utf8'), /## Fixture Handler/)
    assert.deepEqual(stdout.trim().split(/\r?\n/), [
        `Wrote ${path.join(out, 'README.md')}`,
        `Wrote ${path.join(out, 'endpoint_custom.md')}`,
        `Wrote ${path.join(out, 'step_stored.md')}`,
        `Wrote ${path.join(out, 'shared', 'handler_types.md')}`,
    ])
})

test('docs replaces its own pages and leaves other files in the output folder alone', () => {
    const out = freshDir('docs-stale')
    fs.mkdirSync(path.join(out, 'shared'), { recursive: true })
    fs.writeFileSync(path.join(out, 'shared', 'renamed_types.md'), 'stale')
    fs.writeFileSync(path.join(out, 'step_stored.md'), 'stale')
    fs.writeFileSync(path.join(out, 'notes.md'), 'mine')

    const { code, stderr } = docs('docs-stale')

    assert.equal(code, 0, stderr)
    assert.ok(!fs.existsSync(path.join(out, 'shared', 'renamed_types.md')), 'stale shared subschema page should be removed')
    assert.notEqual(fs.readFileSync(path.join(out, 'step_stored.md'), 'utf8'), 'stale')
    assert.equal(fs.readFileSync(path.join(out, 'notes.md'), 'utf8'), 'mine')
})

test('docs leaves out deprecated properties', () => {
    freshDir('docs-deprecated')
    const { code, stderr, out } = docs('docs-deprecated')

    assert.equal(code, 0, stderr)
    assert.doesNotMatch(fs.readFileSync(path.join(out, 'step_stored.md'), 'utf8'), /OldProcedure/)
})

test('docs --include-deprecated keeps deprecated properties and marks them deprecated', () => {
    freshDir('docs-include-deprecated')
    const { code, stderr, out } = docs('docs-include-deprecated', '--include-deprecated')

    assert.equal(code, 0, stderr)
    const page = fs.readFileSync(path.join(out, 'step_stored.md'), 'utf8')
    assert.match(page, /Deprecated\. The procedure, as older configs name it/)
})

/** Run `scheming emit` against the CLI fixture and read back one emitted JSON Schema. */
const emit = (outName, ...args) => {
    const out = freshDir(outName)
    const run = spawnSync(process.execPath, [BIN, 'emit', '--config', path.join(FIXTURE, 'scheming.config.js'), '-o', out, ...args], { encoding: 'utf8' })
    const read = (id) => JSON.parse(fs.readFileSync(path.join(out, `${id}.json`), 'utf8'))
    return { code: run.status, stderr: run.stderr, read }
}

test('emit merges the reviewed entries of the enrichment documents, shared ones included, and leaves drafts out', () => {
    const { code, stderr, read } = emit('emit-enriched')

    assert.equal(code, 0, stderr)
    const schema = read('step_stored')
    assert.equal(schema.properties.Procedure.description, 'The stored procedure to run.')
    assert.deepEqual(schema.properties.Procedure.examples, ['dbo.Fixture'])
    assert.equal(schema.properties.Handler.oneOf[0].properties.Size.description, 'How many rows the handler takes at once.')
    assert.equal(schema.description, 'Fixture schema module', 'the draft root description is left out')
})

test('emit --include-drafts merges draft entries too', () => {
    const { code, stderr, read } = emit('emit-drafts', '--include-drafts')

    assert.equal(code, 0, stderr)
    assert.equal(read('step_stored').description, 'A guess at what the step does.')
})

test('docs shows the descriptions from the enrichment documents', () => {
    freshDir('docs-enriched')
    const { code, stderr, out } = docs('docs-enriched')

    assert.equal(code, 0, stderr)
    assert.match(fs.readFileSync(path.join(out, 'step_stored.md'), 'utf8'), /The stored procedure to run\./)
    assert.match(fs.readFileSync(path.join(out, 'shared', 'handler_types.md'), 'utf8'), /How many rows the handler takes at once\./)
})
