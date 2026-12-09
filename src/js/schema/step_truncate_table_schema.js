///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_truncate_table',
    kind: 'Truncate table',
    field: 'StepConfig',
    title: 'Step Truncate Table',
    description: 'Pipeline step configuration for truncating a table',
    schema: strictObject()
        .prop('Table', S.string().required()),
})
