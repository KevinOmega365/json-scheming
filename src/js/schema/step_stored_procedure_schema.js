///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'

//////////////////////////////////////////////////// allow unused properties //

const ALLOW_UNUSED_PROPERTIES = false

///////////////////////////////////////////////////////////////////// schema //

export const getRestRequestSchema = () => {

    const schema = S.object()

        .additionalProperties(ALLOW_UNUSED_PROPERTIES)
        .id('step_stored_procedure')
        .title('Step Stored Procedure')
        .description('Pipeline step configuration for stored procedures')
        .prop("Procedure", S.string().required())
        .prop("Timeout", S.integer())
        .prop("UseTransaction", S.boolean())

    return schema
}

///////////////////////////////////////////////////////////////////////////////
export default getRestRequestSchema
