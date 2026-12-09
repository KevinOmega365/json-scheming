import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'child_process'
import path from 'path'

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
