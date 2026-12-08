import fs from 'fs'
import path from 'path'

export const DEFAULT_EMIT_DIR = './data/working/schema/'

/** Write one <schema-module-name>.json per distinct schema module. */
export const emitSchemas = (schemas, outDir = DEFAULT_EMIT_DIR) => {
    fs.mkdirSync(outDir, { recursive: true })
    const written = new Set()
    for (const m of schemas) {
        const file = path.join(outDir, `${m.name}.json`)
        if (written.has(file)) continue
        fs.writeFileSync(file, JSON.stringify(m.jsonSchema, null, 4))
        written.add(file)
    }
    return [...written]
}
