///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'

//////////////////////////////////////////////////// allow unused properties //

const ALLOW_UNUSED_PROPERTIES = false

///////////////////////////////////////////////////////////// parameter type //

const parameter = S.object()
    .additionalProperties(ALLOW_UNUSED_PROPERTIES)
    .id('#StoredProcedure.Parameter')
    .prop('ParameterName', S.string().required())
    .prop('ParameterValue', S.string().required())
    .prop('ParameterType', S.string().required())

///////////////////////////////////////////////////////////////////// schema //

export const getStoredProcedureStepSchema = () => {

    const schema = S.object()

        .additionalProperties(ALLOW_UNUSED_PROPERTIES)
        .id('step_stored_procedure')
        .title('Step Stored Procedure')
        .description('Pipeline step configuration for stored procedures')
        .prop("Procedure", S.string().required())
        .prop("Parameters", S.array().items(parameter))
        .prop("Timeout", S.integer())
        .prop("UseTransaction", S.boolean())

    return schema
}

///////////////////////////////////////////////////////////////////////////////

export default getStoredProcedureStepSchema
