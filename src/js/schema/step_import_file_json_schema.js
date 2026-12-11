///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

//////////////////////////////////////////////////////// file to ignore type //

const ignoreFile = strictObject()
    .id('#step_import_file_json.file_to_ignore')
    .title('File to Ignore')
    .prop('FileName', S.string().required())

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_import_file_json',
    kind: 'Import file (JSON)',
    field: 'StepConfig',
    title: 'Step Import File JSON',
    description: 'Pipeline step configuration for importing JSON files',
    schema: strictObject()
        .prop('Directory', S.string().required())
        .prop('FileName', S.string().required())
        .prop('Table', S.string().required())
        .prop('StoreMode', S.string().required())
        .prop('DataRootPath', S.string().required())
        .prop('AutoCreateTableView', S.boolean())
        .prop('FilesToIgnore', S.array().items(ignoreFile)),
})
