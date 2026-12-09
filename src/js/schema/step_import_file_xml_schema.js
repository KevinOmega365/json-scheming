///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_import_file_xml',
    kind: 'Import file (XML)',
    field: 'StepConfig',
    title: 'Step Import File XML',
    description: 'Pipeline step configuration for importing XML files',
    schema: strictObject()
        .prop('Directory', S.string().required())
        .prop('FileName', S.string().required())
        .prop('Table', S.string().required())
        .prop('AutoCreateTableView', S.boolean()),
})
