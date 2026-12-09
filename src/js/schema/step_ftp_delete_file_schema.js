///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_ftp_delete_file',
    kind: 'FTP / Delete file',
    field: 'StepConfig',
    title: 'Step FTP Delete File',
    description: 'Pipeline step configuration for deleting files over FTP',
    schema: strictObject()
        .prop('QuerySystem', S.string().required())
        .prop('QueryName', S.string().required())
        .prop('FileMask', S.string().required())
        .prop('RelativeLocalPath', S.string().required())
        .prop('Table', S.string().required()),
})
