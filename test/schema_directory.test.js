import { test } from 'node:test'
import assert from 'node:assert/strict'
import path from 'path'

import { loadSchemas, loadSharedIds } from '../src/js/cli/schema_module.js'
import { loadEnrichment, checkEnrichment } from '../src/js/cli/enrichment.js'

// The real schema modules, as the CLI loads them (scheming.config.js → schemas).
const SCHEMA_DIR = path.resolve('src/js/schema')
const ENRICHMENT_DIR = path.resolve('src/enrichment')

const ID_PREFIX = { EndpointConfig: 'endpoint_', StepConfig: 'step_' }

/** Yield [jsonPointer, node] for every subschema of a JSON Schema, root included. */
function* subschemas(node, at = '') {
    if (!node || typeof node !== 'object') return
    yield [at, node]
    for (const key of ['properties', 'patternProperties', '$defs', 'definitions']) {
        for (const [name, child] of Object.entries(node[key] ?? {})) yield* subschemas(child, `${at}/${key}/${name}`)
    }
    for (const key of ['items', 'additionalProperties', 'not', 'if', 'then', 'else']) {
        if (node[key] && typeof node[key] === 'object' && !Array.isArray(node[key])) yield* subschemas(node[key], `${at}/${key}`)
    }
    for (const key of ['anyOf', 'oneOf', 'allOf', 'items']) {
        if (Array.isArray(node[key])) for (const [i, child] of node[key].entries()) yield* subschemas(child, `${at}/${key}/${i}`)
    }
}

const modules = await loadSchemas(SCHEMA_DIR)

test('the real schema directory loads at least one schema module', () => {
    assert.ok(modules.length > 0)
})

test('every real schema module has $id, title and description on its root', () => {
    for (const { file, jsonSchema } of modules) {
        for (const key of ['$id', 'title', 'description']) {
            assert.ok(jsonSchema[key], `${path.basename(file)}: root ${key} is missing`)
        }
    }
})

test('every real schema module id starts with the prefix for its config field', () => {
    for (const { file, id, field } of modules) {
        const prefix = ID_PREFIX[field]
        assert.ok(prefix, `${path.basename(file)}: unknown config field "${field}"`)
        assert.ok(id.startsWith(prefix), `${path.basename(file)}: id "${id}" should start with "${prefix}" for ${field}`)
    }
})

test('every object schema with properties in a real schema module sets additionalProperties', () => {
    // Catches a nested S.object() used where strictObject() was meant.
    const offenders = modules.flatMap(({ file, jsonSchema }) =>
        [...subschemas(jsonSchema)]
            .filter(([, node]) => node.properties && !('additionalProperties' in node))
            .map(([at]) => `${path.basename(file)}#${at || '/'}`))
    assert.deepEqual(offenders, [])
})

test('every oneOf and anyOf variant in a real schema module has a title', () => {
    // Without one, the schema documentation calls the variant "Untitled object".
    const offenders = modules.flatMap(({ file, jsonSchema }) =>
        [...subschemas(jsonSchema)]
            .filter(([at, node]) => /\/(oneOf|anyOf)\/\d+$/.test(at) && !node.title)
            .map(([at]) => `${path.basename(file)}#${at}`))
    assert.deepEqual(offenders, [])
})

test('every object schema in a real schema module has a title', () => {
    // Structural titles live in the schema module: without one, the schema documentation
    // calls a nested object, array item or map "Untitled object".
    const offenders = modules.flatMap(({ file, jsonSchema }) =>
        [...subschemas(jsonSchema)]
            .filter(([, node]) => node.type === 'object' && !node.title)
            .map(([at]) => `${path.basename(file)}#${at || '/'}`))
    assert.deepEqual(offenders, [])
})

test('every real enrichment document parses and matches its schema module or shared subschema', async () => {
    // Loading throws on a malformed document; checking lists orphan documents and entries.
    const problems = checkEnrichment(modules, loadEnrichment(ENRICHMENT_DIR), { sharedIds: await loadSharedIds(SCHEMA_DIR) })
    assert.deepEqual(problems, [])
})
