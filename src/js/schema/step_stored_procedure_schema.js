///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////// parameter type //

const parameter = strictObject()
    .id('#StoredProcedure.Parameter')
    .title('Parameter')
    .prop('ParameterName', S.string().required())
    .prop('ParameterValue', S.string().required())
    .prop('ParameterType', S.string().required())

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_stored_procedure',
    kind: 'Stored Procedure',
    field: 'StepConfig',
    title: 'Step Stored Procedure',
    description: 'Pipeline step configuration for stored procedures',
    schema: strictObject()
        .prop("Procedure", S.string().required())
        .prop("Parameters", S.array().items(parameter))
        .prop("Timeout", S.integer())
        .prop("UseTransaction", S.boolean()),
})
