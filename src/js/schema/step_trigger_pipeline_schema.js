///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_trigger_pipeline',
    kind: 'Trigger pipeline',
    field: 'StepConfig',
    title: 'Step Trigger Pipeline',
    description: 'Pipeline step configuration for triggering another pipeline',
    schema: strictObject()
        .prop('GroupRef', S.string().required()),
})
