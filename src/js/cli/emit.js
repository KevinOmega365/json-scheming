import fs from 'fs'
import path from 'path'

export const DEFAULT_EMIT_DIR = './data/working/schema/'

/** Write one <schema-module-id>.json per schema module. */
export const emitSchemas = (schemas, outDir = DEFAULT_EMIT_DIR) => {
    fs.mkdirSync(outDir, { recursive: true })
    return schemas.map(m => {
        const file = path.join(outDir, `${m.id}.json`)
        fs.writeFileSync(file, JSON.stringify(m.jsonSchema, null, 4))
        return file
    })
}
