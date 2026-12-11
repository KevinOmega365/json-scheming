///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

//////////////////////////////////////////////////////// file to ignore type //

const ignoreFile = strictObject()
    .id('#step_insert_file_filestore.file_to_ignore')
    .title('File to Ignore')
    .prop('FileName', S.string().required())

///////////////////////////////////////////////////////// mapping field type //

const mappingField = strictObject()
    .id('#step_insert_file_filestore.mapping_field')
    .title('Mapping Field')
    .prop('FileNamePartIndex', S.integer().required())
    .prop('Field', S.string().required())

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_insert_file_filestore',
    kind: 'Insert file (filestore)',
    field: 'StepConfig',
    title: 'Step Insert File Filestore',
    description: 'Pipeline step configuration for filestore in',
    schema: strictObject()
        .prop('Directory', S.string().required())
        .prop('FileName', S.string().required())
        .prop('Table', S.string().required())
        .prop('AutoCreateTableView', S.boolean().required())
        .prop('FilesToIgnore', S.array().items(ignoreFile).required())
        .prop('SplitChar', S.string())
        .prop('MappingFields', S.array().items(mappingField)),
})
