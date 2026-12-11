#!/usr/bin/env node
import { parseArgs } from 'util'
import { DEFAULT_CONFIG_PATH, loadConfig } from '../src/js/cli/config.js'
import { loadSchemas, loadSharedIds, loadSharedGroups } from '../src/js/cli/schema_module.js'
import { loadEnrichment, enrichSchemas } from '../src/js/cli/enrichment.js'
import { readInput } from '../src/js/cli/input.js'
import { validateRows, INVALID, VALID, INSTANCE } from '../src/js/cli/validate.js'
import { runEnrich } from '../src/js/cli/enrich.js'
import { printReport } from '../src/js/cli/report.js'
import { DEFAULT_EMIT_DIR, emitSchemas } from '../src/js/cli/emit.js'
import { writeInit } from '../src/js/cli/init.js'
import { DEFAULT_DOCS_DIR, writeDocs } from '../src/js/cli/docs.js'

const USAGE = `Usage: scheming <command> [options]

Commands:
  validate [input]   Check config instances against their schema modules
  emit               Write the JSON Schema for every schema module
  docs               Write the schema documentation as Markdown pages
  enrich [input]     Add draft entries to the enrichment documents, then report
  init               Create a starter ${DEFAULT_CONFIG_PATH}

Options:
  -c, --config <path>     Config file (default ${DEFAULT_CONFIG_PATH})
      --allow-additional  Allow properties the schema does not declare
  -h, --help              Show this help

validate:
  -f, --format table|json Output format (default table)
  -k, --kind <name>       Only check this kind (repeatable)
      --only-invalid      List only invalid instances
      --emit <dir>        Also write the JSON Schema files to <dir>
  -e, --examples <n>      Show up to n error examples per error group
  -g, --group <index>     Only show examples for this error group (repeatable;
                          index from "Errors grouped by path"; n defaults to 1)
      --whole             Show the whole config instance, not the value at the path
      --random            Pick examples at random instead of the first n

emit:
  -o, --out <dir>         Output folder (default ${DEFAULT_EMIT_DIR})
      --include-drafts    Also merge draft entries of the enrichment documents

docs:
  -o, --out <dir>         Output folder (default ${DEFAULT_DOCS_DIR})
      --include-deprecated  Keep deprecated properties, marked as such
      --include-drafts    Also merge draft entries of the enrichment documents

enrich:
  Appends a draft entry, with examples from the valid config instances, for every
  property path without one. Never changes an existing entry.

init:
      --force             Overwrite an existing config file
`

const toIndex = (flag, raw, min) => {
    const n = Number(raw)
    if (!Number.isInteger(n) || n < min) throw new Error(`${flag} must be an integer >= ${min}, got: ${raw}`)
    return n
}

/** The schema modules with their enrichment documents merged in, when the config names a directory. */
const loadEnrichedSchemas = async (config, opts) => {
    const schemas = await loadSchemas(config.schemas, { allowAdditional: opts['allow-additional'] })
    if (!config.enrichment) return schemas
    return enrichSchemas(schemas, loadEnrichment(config.enrichment), {
        sharedIds: await loadSharedIds(config.schemas),
        includeDrafts: opts['include-drafts'],
    })
}

const main = async () => {
    const { values: opts, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            config: { type: 'string', short: 'c', default: DEFAULT_CONFIG_PATH },
            'allow-additional': { type: 'boolean', default: false },
            format: { type: 'string', short: 'f', default: 'table' },
            kind: { type: 'string', short: 'k', multiple: true },
            'only-invalid': { type: 'boolean', default: false },
            emit: { type: 'string' },
            examples: { type: 'string', short: 'e' },
            group: { type: 'string', short: 'g', multiple: true },
            whole: { type: 'boolean', default: false },
            random: { type: 'boolean', default: false },
            out: { type: 'string', short: 'o' },
            'include-deprecated': { type: 'boolean', default: false },
            'include-drafts': { type: 'boolean', default: false },
            force: { type: 'boolean', default: false },
            help: { type: 'boolean', short: 'h', default: false },
        },
    })

    const [command, ...rest] = positionals
    if (opts.help || !command) {
        console.log(USAGE)
        return command || opts.help ? 0 : 2
    }

    switch (command) {
        case 'init': {
            writeInit(opts.config, { force: opts.force })
            console.log(`Created ${opts.config}`)
            return 0
        }
        case 'emit': {
            const config = await loadConfig(opts.config)
            const schemas = await loadEnrichedSchemas(config, opts)
            for (const f of emitSchemas(schemas, opts.out ?? DEFAULT_EMIT_DIR)) console.log(`Wrote ${f}`)
            return 0
        }
        case 'docs': {
            const config = await loadConfig(opts.config)
            const schemas = await loadEnrichedSchemas(config, opts)
            const sharedGroups = await loadSharedGroups(config.schemas)
            for (const f of writeDocs(schemas, opts.out ?? DEFAULT_DOCS_DIR, { includeDeprecated: opts['include-deprecated'], sharedGroups })) console.log(`Wrote ${f}`)
            return 0
        }
        case 'enrich': {
            const config = await loadConfig(opts.config)
            if (!config.enrichment) throw new Error(`${opts.config}: "enrichment" (the enrichment document directory) is required for enrich`)
            const schemas = await loadSchemas(config.schemas)
            const results = validateRows(readInput(rest[0] ?? config.input), { kindField: config.kindField, idFields: config.idFields, schemas })
            const instances = new Map()
            for (const r of results.filter(r => r.status === VALID)) {
                if (!instances.has(r.schema)) instances.set(r.schema, [])
                instances.get(r.schema).push(r[INSTANCE])
            }
            runEnrich({ schemas, sharedIds: await loadSharedIds(config.schemas), dir: config.enrichment, instances, names: config.anonymize })
            return 0
        }
        case 'validate': {
            if (!['table', 'json'].includes(opts.format)) throw new Error(`Unknown --format: ${opts.format}`)
            const examples = {
                examples: opts.examples === undefined ? undefined : toIndex('--examples', opts.examples, 1),
                groups: opts.group?.map(g => toIndex('--group', g, 0)),
                whole: opts.whole,
                random: opts.random,
            }
            const config = await loadConfig(opts.config)
            const schemas = await loadSchemas(config.schemas, { allowAdditional: opts['allow-additional'] })
            if (opts.emit) for (const f of emitSchemas(await loadEnrichedSchemas(config, opts), opts.emit)) console.error(`Wrote ${f}`)
            const rows = readInput(rest[0] ?? config.input)
            const results = validateRows(rows, {
                kindField: config.kindField,
                idFields: config.idFields,
                schemas,
                kinds: opts.kind,
            })
            printReport(results, { format: opts.format, onlyInvalid: opts['only-invalid'], idFields: config.idFields, examples })
            return results.some(r => r.status === INVALID) ? 1 : 0
        }
        default:
            console.error(`Unknown command: ${command}\n`)
            console.error(USAGE)
            return 2
    }
}

main().then(
    code => { process.exitCode = code },
    err => { console.error(`Error: ${err.message}`); process.exitCode = 2 },
)
