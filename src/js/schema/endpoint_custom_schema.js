
///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'endpoint_custom',
    kind: 'Custom',
    field: 'EndpointConfig',
    required: false,
    title: 'Endpoint Custom',
    description: 'Endpoint connection config for custom steps',
    schema: strictObject()
        .prop('EndpointUri', S.string().required())
        .prop('Username', S.string().required())
        .prop('Password', S.string().required()),
})
