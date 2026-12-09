///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_api_file_request',
    kind: 'API / File request',
    field: 'StepConfig',
    title: 'Step API File Request',
    description: 'Pipeline step configuration for REST API file downloads',
    schema: strictObject()
        .prop('QuerySystem', S.string().required())
        .prop('QueryName', S.string().required())
        .prop('Table', S.string().required())
        .prop('AutoCreateTableView', S.boolean().required()),
})
